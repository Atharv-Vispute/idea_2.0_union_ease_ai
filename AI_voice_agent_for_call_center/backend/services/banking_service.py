import httpx
from config import NODE_BACKEND_URL

async def call_node_backend(endpoint: str, token: str, method: str = "GET", json_body: dict = None):
    url = f"{NODE_BACKEND_URL}{endpoint}"
    headers = {"Authorization": f"Bearer {token}"}
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            if method == "GET":
                response = await client.get(url, headers=headers)
            else:
                response = await client.post(url, headers=headers, json=json_body)
        if response.status_code >= 400:
            try:
                error_data = response.json()
                message = error_data.get("message", "Request failed")
            except ValueError:
                message = f"Request failed with status {response.status_code}: {response.text}"
            return {"error": True, "message": message}
        try:
            return response.json()
        except ValueError:
            return {"error": True, "message": "Banking backend returned invalid JSON."}
    except Exception as exc:
        return {"error": True, "message": f"Could not reach banking backend: {str(exc)}"}

async def call_node_auth(endpoint: str, json_body: dict):
    url = f"{NODE_BACKEND_URL}{endpoint}"
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(url, json=json_body)
        if response.status_code >= 400:
            try:
                error_data = response.json()
                message = error_data.get("message", "Request failed")
            except ValueError:
                message = f"Request failed with status {response.status_code}: {response.text}"
            return {"error": True, "message": message}
        try:
            return response.json()
        except ValueError:
            return {"error": True, "message": "Banking backend returned invalid JSON."}
    except Exception as exc:
        return {"error": True, "message": f"Could not reach banking backend: {str(exc)}"}

async def send_otp(account_number: str):
    return await call_node_auth("/api/auth/send-otp", {"account_number": account_number})

async def verify_otp(account_number: str, otp: str):
    return await call_node_auth("/api/auth/verify-otp", {"account_number": account_number, "otp": otp})

async def get_balance(token: str):
    return await call_node_backend("/api/account/balance", token)

async def get_statement(token: str):
    return await call_node_backend("/api/statement/mini", token)

async def get_loans(token: str):
    return await call_node_backend("/api/loan/all", token)

async def get_loan_eligibility(token: str):
    return await call_node_backend("/api/loan/eligibility", token)

async def get_fds(token: str):
    return await call_node_backend("/api/fd/all", token)

async def transfer_funds(token: str, to_account: str, amount: float, description: str = "Voice transfer"):
    return await call_node_backend(
        "/api/account/transfer",
        token,
        method="POST",
        json_body={"to_account": to_account, "amount": amount, "description": description}
    )
