def detect_intent(message):

    message = message.lower()

    if "balance" in message:
        return "balance_check"

    elif "loan" in message:
        return "loan_info"

    elif "transfer" in message:
        return "money_transfer"

    elif "fraud" in message:
        return "fraud_alert"

    elif "senior" in message:
        return "senior_mode"

    else:
        return "default"