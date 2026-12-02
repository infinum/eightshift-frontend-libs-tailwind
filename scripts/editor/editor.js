import { useEffect, useState } from '@wordpress/element';
import { dispatch } from '@wordpress/data';
import { InspectorControls, BlockControls } from '@wordpress/block-editor';
import { PortalProvider } from '@eightshift/ui-components';

const portalRoots = new WeakMap();

const getPortalRoot = (body) => {
	if (!body) {
		return undefined;
	}

	let root = portalRoots.get(body);

	if (!root || root.parentNode !== body) {
		root = body.ownerDocument.createElement('div');
		root.className = 'es:css-reset';
		body.appendChild(root);
		portalRoots.set(body, root);
	}

	return root;
};

/**
 * Given a block's client ID and an attribute key, locks post saving in Gutenberg.
 * A lock is created under the name undefined-lock-[blockClientId]-[attributeKey],
 * meaning that a lock can be created for each attribute key of each block.
 * Multiple locks can be present and all of them have to be removed before saving is unlocked.
 *
 * @param {string} blockClientId A block's client ID
 * @param {string} attributeKey The attribute key
 *
 * @access public
 *
 * @returns {void}
 *
 * Usage:
 * ```js
 * lockPostEditing(clientId, getAttrKey('headingContent', attributes, manifest), value);
 * ```
 */
export const lockPostEditing = (blockClientId, attributeKey) => {
	dispatch('core/editor').lockPostSaving(`undefined-lock-${blockClientId}-${attributeKey}`);
};

/**
 * Given a block's client ID and an attribute key, unlocks post saving in Gutenberg.
 * A lock is created under the name undefined-lock-[blockClientId]-[attributeKey],
 * meaning that a lock can be created for each attribute key of each block.
 * Multiple locks can be present and all of them have to be removed before saving is unlocked.
 *
 * @param {string} blockClientId A block's client ID
 * @param {string} attributeKey The attribute key
 *
 * @access public
 *
 * @returns {void}
 *
 * Usage:
 * ```js
 * unlockPostEditing(clientId, getAttrKey('headingContent', attributes, manifest), value);
 * ```
 */
export const unlockPostEditing = (blockClientId, attributeKey) => {
	dispatch('core/editor').unlockPostSaving(`undefined-lock-${blockClientId}-${attributeKey}`);
};

/**
 * Given a block's client ID, attribute key and new value, creates a lock, locks post saving in Gutenberg
 * if the value is undefined, null or an empty string and unlocks that attribute's lock otherwise.
 *
 * A lock is created under the name undefined-lock-[blockClientId]-[attributeKey],
 * meaning that a lock can be created for each attribute key of each block.
 * Multiple locks can be present and all of them have to be removed before saving is unlocked.
 *
 * @param {string} blockClientId A block's client ID
 * @param {string} attributeKey The attribute key
 *
 * @access public
 *
 * @returns {void}
 *
 * Usage:
 * ```js
 * onChange={(value) => {
 *  setAttributes({ [getAttrKey('headingContent', attributes, manifest)]: value });
 *  lockIfUndefined(clientId, getAttrKey('headingContent', attributes, manifest), value);
 * }}
 * ```
 */
export const lockIfUndefined = (blockClientId, attributeKey, value) => {
	if (typeof value === 'undefined' || value === null || value === '') {
		lockPostEditing(blockClientId, attributeKey);

		return;
	}

	unlockPostEditing(blockClientId, attributeKey);
};

/**
 * Initialize the block context with all necessary data
 *
 * @component
 * @param {Object} props - Component props.
 * @param {JSX.Element?} [props.options] - Options component
 * @param {JSX.Element?} [props.toolbar] - Toolbar component
 * @param {JSX.Element?} [props.editor] - Editor component
 * @param {JSX.Element?} [props.toolbarPortalElement] - Portal override element to use for toolbar. Set to `false` to disable.
 * @param {JSX.Element?} [props.editorPortalElement] - Portal override element to use for editor view. Set to `false` to disable.
 * @param {JSX.Element?} [props.optionsPortalElement] - Portal override element to use for options view. Set to `false` to disable.
 *
 * @returns {JSX.Element} The GutenbergBlock component.
 *
 * @access public
 * @since 1.0.0
 *
 * @example
 * <GutenbergBlock
 * 	{...props}
 * 	options={OptionsComponent}
 * 	editor={EditorComponent}
 * />
 *
 */
export const GutenbergBlock = (props) => {
	const { options: OptionsComponent, toolbar: ToolbarComponent, editor: EditorComponent, toolbarPortalElement: toolbarPortalOverride, editorPortalElement: editorPortalOverride, optionsPortalElement: optionsPortalOverride } = props;

	const iframeBody = document.querySelector('.block-editor-iframe__scale-container > iframe')?.contentDocument?.body;
	const optionsBody = OptionsComponent && optionsPortalOverride === undefined ? document.body : undefined;
	const canvasBody = (ToolbarComponent && toolbarPortalOverride === undefined) || (EditorComponent && editorPortalOverride === undefined) ? iframeBody : undefined;
	const [portalTargets, setPortalTargets] = useState({});

	useEffect(() => {
		setPortalTargets({ options: getPortalRoot(optionsBody), canvas: getPortalRoot(canvasBody) });
	}, [optionsBody, canvasBody]);

	const { optionsPortalElement = portalTargets.options, toolbarPortalElement = portalTargets.canvas, editorPortalElement = portalTargets.canvas } = props;
	const options = OptionsComponent && (
		<InspectorControls>
			<div className='es:css-reset'>
				<OptionsComponent {...props} />
			</div>
		</InspectorControls>
	);

	return (
		<>
			{options && optionsPortalElement && <PortalProvider portalElement={optionsPortalElement}>{options}</PortalProvider>}
			{options && !optionsPortalElement && options}

			{ToolbarComponent && toolbarPortalElement && (
				<PortalProvider portalElement={toolbarPortalElement}>
					<BlockControls>
						<ToolbarComponent {...props} />
					</BlockControls>
				</PortalProvider>
			)}

			{ToolbarComponent && !toolbarPortalElement && (
				<BlockControls>
					<ToolbarComponent {...props} />
				</BlockControls>
			)}

			{EditorComponent && editorPortalElement && (
				<PortalProvider portalElement={editorPortalElement}>
					<EditorComponent {...props} />
				</PortalProvider>
			)}

			{EditorComponent && !editorPortalElement && <EditorComponent {...props} />}
		</>
	);
};
