import { __, sprintf } from '@wordpress/i18n';
import { Inserter } from '@wordpress/block-editor';
import { useSuspenseSelect } from '@wordpress/data';
import { Button } from '@eightshift/ui-components';
import { add } from '@eightshift/ui-components/icons';
import { clsx } from '@eightshift/ui-components/utilities';

/**
 * A replacement for the default Gutenberg inserter, whose styling can vary between WP versions.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {string} props.clientId - Client ID of the block in which the inserter belongs.
 * @param {boolean|string|JSX.Element} [props.label] - Label of the inserter.
 * @param {string} [props.className] - Additional classes to add to the control base.
 * @param {boolean} [props.prioritizePatterns] - Whether to show patterns before blocks in the inserter.
 * @param {boolean} [props.alwaysVisible=false] - If `true`, the inserter is always visible, regardless of whether the block is selected.
 * @param {boolean} [props.hidden] - If `true`, the component is not rendered.
 * @param {Object} [props.inserterProps] - Props forwarded to Gutenberg's Inserter, overriding its defaults.
 *
 * @returns {JSX.Element} The BlockInserter component.
 *
 * @example
 * <InnerBlocks renderAppender={() => <BlockInserter />} />
 *
 * @preserve
 */
export const BlockInserter = (props) => {
	const { clientId, label, className, prioritizePatterns = false, alwaysVisible = false, hidden, inserterProps } = props;

	const currentBlockClientId = useSuspenseSelect((select) => select('core/block-editor')?.getSelectedBlockClientId());

	if (hidden) {
		return null;
	}

	if (!alwaysVisible && currentBlockClientId !== clientId) {
		return null;
	}

	return (
		<Inserter
			rootClientId={clientId}
			prioritizePatterns={prioritizePatterns}
			__experimentalIsQuick
			isAppender
			isQuick
			renderToggle={(appenderProps) => {
				const { onToggle, disabled, hasSingleBlockType, blockTitle } = appenderProps;

				let labelText = label;

				if (label === true) {
					labelText = sprintf(__('Add %s', 'eightshift-frontend-libs'), hasSingleBlockType ? blockTitle : __('a block', 'eightshift-frontend-libs'));
				}

				return (
					<Button
						onPress={onToggle}
						disabled={disabled}
						icon={add}
						className={clsx(className, 'es:font-sans')}
					>
						{labelText}
					</Button>
				);
			}}
			{...inserterProps}
		/>
	);
};
