/**
 * Recovery Agent
 * Classifies failures (MISSING_FIELDS, API_FAILURE, AUTH_EXPIRED, RATE_LIMIT, TRANSIENT)
 * and decides between retry_with_backoff and escalate.
 */
const handleFailure = async (errorType, errorMessage, retryCount = 0, maxRetries = 3) => {
  let classifiedType = errorType || 'TRANSIENT';
  const msg = (errorMessage || '').toLowerCase();

  if (msg.includes('auth') || msg.includes('credential') || msg.includes('unauthorized') || msg.includes('token')) {
    classifiedType = 'AUTH_EXPIRED';
  } else if (msg.includes('rate limit') || msg.includes('429')) {
    classifiedType = 'RATE_LIMIT';
  } else if (msg.includes('missing') || msg.includes('null')) {
    classifiedType = 'MISSING_FIELDS';
  } else if (msg.includes('network') || msg.includes('timeout') || msg.includes('503')) {
    classifiedType = 'TRANSIENT';
  }

  let decision = 'escalate';
  let backoffMs = 0;

  if (classifiedType === 'AUTH_EXPIRED' || classifiedType === 'MISSING_FIELDS') {
    decision = 'escalate';
  } else if (retryCount < maxRetries) {
    decision = 'retry_with_backoff';
    backoffMs = Math.pow(2, retryCount) * 1000;
  } else {
    decision = 'escalate';
  }

  return {
    classifiedType,
    decision,
    backoffMs,
    reason: `Failure classified as ${classifiedType}. Decision: ${decision}${backoffMs ? ` after ${backoffMs}ms` : ''}.`
  };
};

module.exports = {
  handleFailure
};

