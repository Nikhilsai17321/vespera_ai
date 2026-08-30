/**
 * Validation Agent
 * Verifies required output fields.
 */
const validateNodeOutput = async (node, result) => {
  if (!result || !result.success) {
    return {
      isValid: false,
      reason: result?.error || 'Node execution returned failure result',
      errorType: result?.errorType || 'EXECUTION_FAILED'
    };
  }

  if (result.output === undefined || result.output === null) {
    return {
      isValid: false,
      reason: `Node ${node.id} produced null or undefined output`,
      errorType: 'MISSING_FIELDS'
    };
  }

  return {
    isValid: true,
    reason: `Node ${node.id} output validated successfully.`
  };
};

module.exports = {
  validateNodeOutput
};

