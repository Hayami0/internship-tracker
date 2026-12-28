# Milestone 11: a login page that stares back

Built before Milestones 8 to 10, because the owner asked for it.

## The prompt

> **Idea:** the round stations on the InternLine lines are eyes. They wait for a
> reply, just like you.
>
> 1. **It reacts to you.** The eyes follow your finger, mouse or typing. They
>    shut when you type a password, except one that peeks. Lines can be plucked
>    like strings, and a new eye opens where you tap.
> 2. **Mini game.** One button: hold to rise, let go to fall. Catch replies and
>    avoid ghosts, because companies "ghost" you. It slowly gets harder, and you
>    can play again at once.
> 3. **A reason to try again.** Every round ends with a new silly excuse from
>    HR. There are 12. After that the collection is finished.
> 4. **Fair play.** No tricks, guilt, sound, tracking or waiting before login.
>    The form is always visible and works without the game.
> 5. **Safe and accessible.** The eyes never read the password. It works with a
>    keyboard, touch, small screens and reduced motion. No new packages or cost.

## The psychology behind it

| Idea | How it is used here |
|---|---|
| Information gap: an open question makes you curious | "3 of 12 excuses heard" |
| Flow: a task that is neither too easy nor too hard | One button, slow start, speed limit |
| Quick feedback | Eyes, strings and score answer at once |
| Left out on purpose: endless rewards, streaks, guilt | They work against the person |

## Files

| File | Job |
|---|---|
| `src/lib/waiting-game.ts` | Rules of the game, excuses, saved record. No drawing |
| `src/lib/waiting-game.test.ts` | Tests, with a robot that proves you can always pass |
| `src/components/stage-scene.ts` | Draws the eyes and the game on a canvas |
| `src/components/login-stage.tsx` | Connects mouse, touch, keyboard and form to the drawing |
| `src/components/auth-page.tsx` | Shows the stage on the login and register pages |

## Decisions

- Nothing moves until you do something, so it is calm and saves battery.
- For a password field the code checks only that you are in it and whether it is
  shown. It does not read the text or even its length.
- The best score and the number of excuses are saved in the browser
  (`localStorage`), not in the database. A visitor has no account yet.
