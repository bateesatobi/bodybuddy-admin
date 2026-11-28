/** @type {import('eslint').Rule.RuleModule} */
const noRawHex = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow raw hex/rgb colors outside packages/tokens. Import from @boda/tokens.',
    },
    schema: [],
    messages: {
      noHex:
        'Raw color "{{value}}" is not allowed outside packages/tokens. Use @boda/tokens.',
    },
  },
  create(context) {
    const filename = context.filename || context.getFilename();
    const normalized = filename.replace(/\\/g, '/');
    if (normalized.includes('/packages/tokens/')) {
      return {};
    }
    // Allow SVG assets (token colors duplicated into illustrations by design)
    if (
      normalized.includes('/packages/assets/illustrations/') ||
      normalized.includes('/packages/tokens/')
    ) {
      return {};
    }

    const hexRegex = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/;

    function check(node, value) {
      if (typeof value !== 'string') return;
      // Template strings that only interpolate token values may still contain
      // # from CSS if someone hardcodes — flag literal hex only.
      const hex = value.match(hexRegex);
      if (hex) {
        context.report({ node, messageId: 'noHex', data: { value: hex[0] } });
      }
    }

    return {
      Literal(node) {
        if (typeof node.value === 'string') check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.cooked ?? node.value.raw);
      },
    };
  },
};

export default {
  rules: {
    'no-raw-hex': noRawHex,
  },
};
