from chatbot.intent_handler import detect_intent
from chatbot.responses import responses

from authentication.face_recognition import verify_face
from authentication.otp_verification import verify_otp

from voice.text_to_speech import speak

import time


print("\n===================================")
print("     UNIONTRUST AI KIOSK")
print("===================================\n")


speak("Welcome to UnionTrust AI Kiosk")


language = input(
    "Choose language (en/mr/hi): "
)


print("\nAI Assistant Ready ✅")


while True:

    user_message = input("\nYou: ")

    if user_message.lower() == "exit":

        speak("Thank you for using UnionTrust AI")

        print("\nAI: Thank you for using UnionTrust AI")

        break


    print("\nAI is processing your request...")

    time.sleep(1)

    intent = detect_intent(user_message)

    ai_response = responses[intent][language]

    print("\nAI:", ai_response)

    speak(ai_response)


    if intent == "balance_check":

        face_verified = verify_face()

        if face_verified:

            speak("Face verified successfully")

            otp_verified = verify_otp()

            if otp_verified:

                speak("OTP verified successfully")

                print("\nFetching Account Details...")

                time.sleep(2)

                print("\n===================================")
                print("        ACCOUNT SUMMARY")
                print("===================================")

                print("Account Holder : Jagdish Sonawane")
                print("Account Type   : Savings Account")
                print("Available Bal. : ₹45,000")
                print("Branch         : Union Bank")

                print("===================================\n")

                speak(
                    "Your available account balance is forty five thousand rupees"
                )


    elif intent == "loan_info":

        print("\n===================================")
        print("         AVAILABLE LOANS")
        print("===================================")

        print("1. Home Loan")
        print("2. Education Loan")
        print("3. Business Loan")
        print("4. Vehicle Loan")

        print("===================================\n")


    elif intent == "money_transfer":

        receiver = input("\nEnter Receiver Name: ")

        amount = input("Enter Amount: ")

        print("\nProcessing Secure Transaction...")

        time.sleep(2)

        print(
            f"\n₹{amount} transferred successfully to {receiver} ✅"
        )

        speak("Money transferred successfully")


    elif intent == "fraud_alert":

        print("\n===================================")
        print("         SECURITY TIPS")
        print("===================================")

        print("• Never share OTP")
        print("• Verify bank links")
        print("• Avoid unknown calls")
        print("• Use official banking apps")

        print("===================================\n")


    elif intent == "senior_mode":

        print("\n===================================")
        print("    SENIOR CITIZEN MODE ENABLED")
        print("===================================")

        print("• Large Text Activated")
        print("• Voice Guidance Enabled")
        print("• Simplified Navigation Enabled")

        print("===================================\n")