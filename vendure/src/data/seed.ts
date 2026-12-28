import { INestApplicationContext } from '@nestjs/common';
import { CurrencyCode, GlobalFlag, JobState } from '@vendure/common/lib/generated-types';
import {
    AssetService,
    ChannelService,
    CollectionService,
    ConfigService,
    CountryService,
    defaultShippingCalculator,
    defaultShippingEligibilityChecker,
    FacetService,
    FacetValueService,
    ID,
    isGraphQlErrorResult,
    isInspectableJobQueueStrategy,
    JobQueueService,
    LanguageCode,
    manualFulfillmentHandler,
    PaymentMethodService,
    ProductOptionGroupService,
    ProductOptionService,
    ProductService,
    ProductVariantService,
    RequestContext,
    RequestContextService,
    SearchService,
    ShippingMethodService,
    TaxCategoryService,
    TaxRateService,
    TransactionalConnection,
    User,
    ZoneService,
} from '@vendure/core';
import { Readable } from 'stream';

import { barionPaymentHandler } from '../plugins/vendure-barion/barion.handler';
import { drawProductImage } from './demo-images';
import { collections, products, shippingMethods } from './shop-data';

const languageCode = LanguageCode.hu;
const VAT_PERCENT = 27;
const JOBS_TIMEOUT_MS = 2 * 60 * 1000;

/** Vendure stores money in minor units, also for HUF: 8 900 Ft is 890000. */
const forint = (amount: number) => amount * 100;

/**
 * Fills an empty, bootstrapped Vendure (server or worker) with the demo shop, and resolves once
 * the collections are filled and the search index is built.
 */
export async function seed(app: INestApplicationContext): Promise<void> {
    await app.get(JobQueueService).start();

    // The channel must be HUF before any prices are created, so set it up first and then
    // continue with a fresh context that sees the updated channel.
    const taxCategoryId = await seedChannel(app, await createSuperadminContext(app));
    const ctx = await createSuperadminContext(app);

    await seedCheckoutMethods(app, ctx);
    const facetValueIds = await seedCollections(app, ctx);
    for (const product of products) {
        await seedProduct(app, ctx, product, facetValueIds[product.collection], taxCategoryId);
    }

    // Creating variants triggers the jobs that put them into collections. Index after that.
    await waitForJobs(app);
    await app.get(SearchService).reindex(ctx);
    await waitForJobs(app);
}

async function createSuperadminContext(app: INestApplicationContext): Promise<RequestContext> {
    const { identifier } = app.get(ConfigService).authOptions.superadminCredentials;
    const user = await app
        .get(TransactionalConnection)
        .rawConnection.getRepository(User)
        .findOneOrFail({ where: { identifier }, relations: { roles: { channels: true } } });
    return app.get(RequestContextService).create({ apiType: 'admin', user, languageCode });
}

/** Country, zone, VAT and the default channel's settings. Returns the tax category id. */
async function seedChannel(app: INestApplicationContext, ctx: RequestContext): Promise<ID> {
    const country = await app.get(CountryService).create(ctx, {
        code: 'HU',
        enabled: true,
        translations: [{ languageCode, name: 'Magyarország' }],
    });
    const zone = await app.get(ZoneService).create(ctx, { name: 'Magyarország', memberIds: [country.id] });
    const taxCategory = await app.get(TaxCategoryService).create(ctx, { name: 'Általános', isDefault: true });
    await app.get(TaxRateService).create(ctx, {
        name: `ÁFA ${VAT_PERCENT}%`,
        enabled: true,
        value: VAT_PERCENT,
        categoryId: taxCategory.id,
        zoneId: zone.id,
    });
    const channel = await app.get(ChannelService).update(ctx, {
        id: ctx.channelId,
        defaultLanguageCode: languageCode,
        availableLanguageCodes: [languageCode],
        defaultCurrencyCode: CurrencyCode.HUF,
        availableCurrencyCodes: [CurrencyCode.HUF],
        pricesIncludeTax: true,
        defaultTaxZoneId: zone.id,
        defaultShippingZoneId: zone.id,
    });
    if (isGraphQlErrorResult(channel)) {
        throw new Error(`Could not update the channel: ${channel.message}`);
    }
    return taxCategory.id;
}

async function seedCheckoutMethods(app: INestApplicationContext, ctx: RequestContext) {
    for (const { code, name, description, price } of shippingMethods) {
        await app.get(ShippingMethodService).create(ctx, {
            code,
            fulfillmentHandler: manualFulfillmentHandler.code,
            checker: {
                code: defaultShippingEligibilityChecker.code,
                arguments: [{ name: 'orderMinimum', value: '0' }],
            },
            calculator: {
                code: defaultShippingCalculator.code,
                arguments: [
                    { name: 'rate', value: String(forint(price)) },
                    { name: 'includesTax', value: 'auto' },
                    { name: 'taxRate', value: String(VAT_PERCENT) },
                ],
            },
            translations: [{ languageCode, name, description }],
        });
    }
    // The handler takes no arguments: the Barion credentials live in .env only.
    await app.get(PaymentMethodService).create(ctx, {
        code: 'barion',
        enabled: true,
        handler: { code: barionPaymentHandler.code, arguments: [] },
        translations: [{ languageCode, name: 'Barion', description: 'Bankkártyás fizetés a Barion rendszerén keresztül.' }],
    });
}

/** Each collection is filled by a facet value. Returns those facet value ids by collection slug. */
async function seedCollections(app: INestApplicationContext, ctx: RequestContext) {
    const facet = await app.get(FacetService).create(ctx, {
        code: 'kategoria',
        isPrivate: false,
        translations: [{ languageCode, name: 'Kategória' }],
    });
    const facetValueIds: Record<string, ID> = {};
    for (const { slug, name, description } of collections) {
        const facetValue = await app.get(FacetValueService).create(ctx, facet, {
            code: slug,
            translations: [{ languageCode, name }],
        });
        facetValueIds[slug] = facetValue.id;
        await app.get(CollectionService).create(ctx, {
            filters: [
                {
                    code: 'facet-value-filter',
                    arguments: [
                        { name: 'facetValueIds', value: JSON.stringify([facetValue.id]) },
                        { name: 'containsAny', value: 'false' },
                    ],
                },
            ],
            translations: [{ languageCode, name, slug, description }],
        });
    }
    return facetValueIds;
}

async function seedProduct(
    app: INestApplicationContext,
    ctx: RequestContext,
    data: (typeof products)[number],
    facetValueId: ID,
    taxCategoryId: ID,
) {
    const { slug, name, description, optionGroup, variants } = data;
    const assetIds = await seedImages(app, ctx, data);
    const product = await app.get(ProductService).create(ctx, {
        enabled: true,
        featuredAssetId: assetIds[0],
        assetIds,
        facetValueIds: [facetValueId],
        translations: [{ languageCode, name, slug, description }],
    });

    let groupId: ID | undefined;
    if (optionGroup) {
        const group = await app.get(ProductOptionGroupService).create(ctx, {
            code: `${slug}-valtozat`,
            translations: [{ languageCode, name: optionGroup }],
        });
        groupId = group.id;
        await app.get(ProductService).addOptionGroupToProduct(ctx, product.id, groupId);
    }

    for (const [i, variant] of variants.entries()) {
        const optionIds: ID[] = [];
        if (groupId && variant.option) {
            const option = await app.get(ProductOptionService).create(ctx, groupId, {
                productOptionGroupId: groupId,
                code: variant.sku.toLowerCase(),
                translations: [{ languageCode, name: variant.option }],
            });
            optionIds.push(option.id);
        }
        await app.get(ProductVariantService).create(ctx, [
            {
                productId: product.id,
                sku: variant.sku,
                price: forint(variant.price),
                taxCategoryId,
                stockOnHand: variant.stock,
                trackInventory: GlobalFlag.TRUE,
                optionIds,
                // seedImages() draws one image per colour first, in variant order.
                ...(variant.glaze ? { featuredAssetId: assetIds[i], assetIds: [assetIds[i]] } : {}),
                translations: [{ languageCode, name: variant.option ? `${name} – ${variant.option}` : name }],
            },
        ]);
    }
}

/** Colour variants get one whole-piece image each; the remaining images are the other views. */
async function seedImages(app: INestApplicationContext, ctx: RequestContext, data: (typeof products)[number]) {
    const colours = data.variants.flatMap(v => v.glaze ?? []);
    const assetIds: ID[] = [];
    for (let i = 0; i < data.imageCount; i++) {
        const isColourImage = i < colours.length;
        const view = isColourImage ? 0 : i - Math.max(colours.length - 1, 0);
        const image = await drawProductImage(data.shape, isColourImage ? colours[i] : data.glaze, view);
        const asset = await app
            .get(AssetService)
            .createFromFileStream(Readable.from([image]), `${data.slug}-${i + 1}.jpg`, ctx);
        if (isGraphQlErrorResult(asset)) {
            throw new Error(`Could not create the image for ${data.slug}: ${asset.message}`);
        }
        assetIds.push(asset.id);
    }
    return assetIds;
}

async function waitForJobs(app: INestApplicationContext) {
    const { jobQueueStrategy } = app.get(ConfigService).jobQueueOptions;
    if (!isInspectableJobQueueStrategy(jobQueueStrategy)) {
        throw new Error('The seed needs an inspectable job queue strategy.');
    }
    const deadline = Date.now() + JOBS_TIMEOUT_MS;
    while (true) {
        // Wait before the first check too: Vendure debounces some events by 50ms before it adds
        // their jobs.
        await new Promise(resolve => setTimeout(resolve, 500));
        const unsettled = await jobQueueStrategy.findMany({ filter: { isSettled: { eq: false } } });
        if (unsettled.totalItems === 0) {
            break;
        }
        if (Date.now() > deadline) {
            const queues = [...new Set(unsettled.items.map(job => job.queueName))].join(', ');
            throw new Error(`${unsettled.totalItems} job(s) did not finish in time, in: ${queues}`);
        }
    }
    const failed = await jobQueueStrategy.findMany({ filter: { state: { eq: JobState.FAILED } } });
    if (failed.totalItems > 0) {
        const { queueName, error } = failed.items[0];
        throw new Error(`${failed.totalItems} job(s) failed. First one, in "${queueName}": ${JSON.stringify(error)}`);
    }
}
