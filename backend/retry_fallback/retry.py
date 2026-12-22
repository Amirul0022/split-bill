import time
from retry_fallback.logger import write_log

RETRYABLE = (ConnectionError, TimeoutError)

def call_with_fallback(service, primary, fallback, max_retries=3, base_delay=1,
                       sleep=time.sleep):
    """Mengembalikan (hasil, dari_fallback)."""
    for attempt in range(1, max_retries + 2):
        try:
            result = primary()
            write_log(service, attempt, "success")
            return result, False
        except RETRYABLE as error:
            write_log(service, attempt, "failed", str(error))
            if attempt <= max_retries:
                sleep(base_delay * 2 ** (attempt - 1))
        except Exception as error:
            write_log(service, attempt, "failed", type(error).__name__)
            break
    result = fallback()
    write_log(service, attempt, "fallback", fallback=True)
    return result, True
