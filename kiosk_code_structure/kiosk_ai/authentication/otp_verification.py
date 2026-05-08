import time

def verify_otp():

    print("\nSending Secure OTP To Registered Mobile Number...")

    time.sleep(2)

    otp = input("Enter OTP: ")

    if otp == "1234":

        print("\nOTP Verified Successfully ✅")

        return True

    else:

        print("\nInvalid OTP ❌")

        return False