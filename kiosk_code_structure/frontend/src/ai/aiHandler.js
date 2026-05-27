import { detectIntent } from './intents'

import {
  getBalance,
  getMiniStatement,
  getLoanEligibility,
  getFDRates
} from '../services/bankingApi'

const aiHandler = async (message) => {

  const intent = detectIntent(message)

  switch(intent) {

    case 'CHECK_BALANCE': {

      const data = await getBalance()

      return `Your current balance is ${data.balance} rupees`
    }

    case 'MINI_STATEMENT': {

      const data = await getMiniStatement()

      return `You have ${data.mini_statement.last_5_transactions.length} recent transactions`
    }

    case 'LOAN_INFO': {

      const data = await getLoanEligibility()

      return `You are eligible for loan up to ${data.eligible_amount} rupees`
    }

    case 'FD_INFO': {

      const data = await getFDRates()

      return `Current fixed deposit rates are available from 4.5 percent`
    }

    default:
      return `Sorry, I did not understand your request`
  }
}

export default aiHandler