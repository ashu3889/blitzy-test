import os
import sys

def main():
    app_env = os.getenv("APP_ENV", "development")
    greeting = os.getenv("GREETING", "Hello")
    name = os.getenv("NAME", "World")
    line = f"[{app_env}] {greeting}, {name}!"
    print(line.upper() if "--upper" in sys.argv[1:] else line)


if __name__ == "__main__":
    main()