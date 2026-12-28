import type { CodegenConfig } from '@graphql-codegen/cli';

// Follows https://docs.vendure.io/guides/storefront/codegen/
// CODEGEN_SCHEMA can point to another server or a local .graphql file.
const config: CodegenConfig = {
	overwrite: true,
	schema: process.env.CODEGEN_SCHEMA ?? 'http://localhost:3000/shop-api',
	documents: 'src/**/*.graphql.ts',
	generates: {
		'src/lib/server/gql/': {
			preset: 'client',
			presetConfig: { fragmentMasking: false },
			config: {
				// Plain query strings: no graphql package needed at runtime
				documentMode: 'string',
				scalars: { Money: 'number' },
				namingConvention: { enumValues: 'keep' },
				useTypeImports: true
			}
		}
	}
};

export default config;
