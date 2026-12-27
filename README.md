# Neural Doodle

Teach a very small brain to read your very bad drawings.

**Play it: https://shineyrbl-byte.github.io/neural-doodle/**

![Neural Doodle](screenshot.png)

## How to play

Choose two to six words, from the list or your own. Draw every word six times, watch the brain learn, and then sit the exam together: you draw, it guesses. When it is wrong, teach it that drawing too. Nothing you draw leaves your device.

## How it works

A real neural network with 24 cells, written without any library. It sees 16 by 16 dots. The tests check its learning steps against slow, careful arithmetic, and check that it recognises new drawings after only six examples of each word.

Plain HTML, CSS and JavaScript. No build step and no accounts. The rules are in `logic.js` and the screen is in `app.js`.

## Run it

```
npm run dev
npm test
```

Then open http://localhost:4190.
