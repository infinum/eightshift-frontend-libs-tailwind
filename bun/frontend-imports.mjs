import { Linter } from 'eslint';

const legacy = '@eightshift/frontend-libs-tailwind/scripts';
const browserHelpers = new Set(['checkAttr', 'tailwindClasses']);

export function transformFrontendImports(source) {
	if (!source.includes(legacy)) {
		return source;
	}

	const edits = [];
	const messages = new Linter().verify(source, [
		{
			languageOptions: { ecmaVersion: 'latest', sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } } },
			plugins: {
				frontend: {
					rules: {
						imports: {
							create() {
								return {
									ImportDeclaration(node) {
										if (node.source.value === legacy && !node.attributes?.length && node.specifiers.length && node.specifiers.every((specifier) => specifier.type === 'ImportSpecifier' && browserHelpers.has(specifier.imported.name ?? specifier.imported.value))) {
											edits.push(node.source.range[1] - 1);
										}
									},
								};
							},
						},
					},
				},
			},
			rules: { 'frontend/imports': 'error' },
		},
	]);

	if (messages.some(({ fatal }) => fatal)) {
		return source;
	}

	for (const offset of edits.reverse()) {
		source = `${source.slice(0, offset)}/frontend${source.slice(offset)}`;
	}

	return source;
}
