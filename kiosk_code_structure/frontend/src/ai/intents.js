export const detectIntent = (text) => {

  const msg = text.toLowerCase()

  // BALANCE
  if (
    msg.includes('balance') ||
    msg.includes('money')
  ) {
    return 'CHECK_BALANCE'
  }

  // STATEMENT
  if (
    msg.includes('statement') ||
    msg.includes('transactions')
  ) {
    return 'MINI_STATEMENT'
  }

  // LOAN
  if (
    msg.includes('loan')
  ) {
    return 'LOAN_INFO'
  }

  // FD
  if (
    msg.includes('fd') ||
    msg.includes('fixed deposit')
  ) {
    return 'FD_INFO'
  }

  return 'UNKNOWN'
}