import os
import sys

def main():
    app_env = os.getenv("APP_ENV", "development")
    greeting = os.getenv("GREETING", "Hello")
    name = os.getenv("NAME", "World")
    line = f"[{app_env}] {greeting}, {name}!"
    # "--upper" is matched as an exact literal token anywhere in sys.argv[1:] and
    # nothing is interpreted, so a bare "--" before it still enables uppercase.
    print(line.upper() if "--upper" in sys.argv[1:] else line)


if __name__ == "__main__":
    main()