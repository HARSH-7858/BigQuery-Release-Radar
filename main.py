def main():
    print("Welcome to your first Python project!")
    print("This script is running from main.py.")
    
    # Prompt the user for input
    name = input("What is your name? ")
    if name.strip():
        print(f"Hello, {name}! Let's build something awesome.")
    else:
        print("Hello, World!")

if __name__ == "__main__":
    main()
