# hello-world

A minimal Python hello world project.

## Run

```
python main.py
```

Output:

```
[development] Hello, World!
```

Add `--upper` to print the same line in uppercase:

```
python main.py --upper
```

Output:

```
[DEVELOPMENT] HELLO, WORLD!
```

The greeting is built from three environment variables:

| Variable | Default |
| --- | --- |
| `APP_ENV` | `development` |
| `GREETING` | `Hello` |
| `NAME` | `World` |
