import { useServerSideRender } from '@wordpress/server-side-render';
import { EmptyState } from '@eightshift/ui-components';
import { Spinner } from '@eightshift/ui-components/icons';
import { useSelect } from '@wordpress/data';
import { RawHTML, useEffect, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { clsx } from '@eightshift/ui-components/utilities';

/**
 * Wraps Gutenberg's ServerSideRender component with a bit of extra styles.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {string} props.block - Fully qualified block name.
 * @param {Object} props.attributes - Block attributes.
 * @param {string} props.className - Classes to pass to the rendered content wrapper.
 *
 * @returns {JSX.Element} The ServerSideRender component.
 *
 * @example
 * <ServerSideRender
 *  block="core/latest-posts"
 *  attributes={{
 *   myProp: true,
 *  }}
 * />
 *
 */
export const ServerSideRender = (props) => {
	const { className, urlQueryArgs, EmptyResponsePlaceholder, ErrorResponsePlaceholder, LoadingResponsePlaceholder, ...request } = props;
	const postId = useSelect((select) => select('core/editor')?.getCurrentPostId?.(), []);
	const { content, status, error } = useServerSideRender({
		...request,
		urlQueryArgs: { ...(typeof postId === 'number' && postId > 0 && { post_id: postId }), ...urlQueryArgs },
	});
	const [previousContent, setPreviousContent] = useState('');

	useEffect(() => {
		if (status === 'success') {
			setPreviousContent(content ?? '');
		}
	}, [content, status]);

	const frameClassName = clsx('es:pointer-events-none es:rounded-8 es:border es:border-dashed es:border-gray-300 es:p-8 es:flow-root', className);
	const placeholderProps = { ...props, className: frameClassName };

	if (status === 'error') {
		if (ErrorResponsePlaceholder) {
			return (
				<ErrorResponsePlaceholder
					{...placeholderProps}
					message={error}
				/>
			);
		}

		return (
			<EmptyState
				className={frameClassName}
				label={sprintf(__('Error loading block: %s', 'eightshift-frontend-libs'), error || __('Unknown error', 'eightshift-frontend-libs'))}
			/>
		);
	}

	if (status === 'success' && !content) {
		if (EmptyResponsePlaceholder) {
			return <EmptyResponsePlaceholder {...placeholderProps} />;
		}

		return (
			<EmptyState
				className={frameClassName}
				label={__('Block rendered as empty.', 'eightshift-frontend-libs')}
			/>
		);
	}

	if (status === 'loading') {
		const preview = previousContent && <RawHTML className={frameClassName}>{previousContent}</RawHTML>;

		if (LoadingResponsePlaceholder) {
			return <LoadingResponsePlaceholder {...placeholderProps}>{preview}</LoadingResponsePlaceholder>;
		}

		return (
			preview || (
				<EmptyState
					className={frameClassName}
					role='status'
					label={__('Loading preview…', 'eightshift-frontend-libs')}
					icon={<Spinner />}
				/>
			)
		);
	}

	return <RawHTML className={frameClassName}>{content ?? ''}</RawHTML>;
};
