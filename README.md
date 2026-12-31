# Earth events timeline

An illustrated, interactive timeline of 95 major events, from Earth's formation to 2026, that lets you measure the time between any two of them.

**[Open the timeline](https://aravinda89.github.io/timeline/)**

For example, the last mammoths died about 600 years after the Great Pyramid was built.

## What you can do

- **Measure any two events.** Pick them from the lists, drag the two markers on the ruler, or press From and To beside an event.
- **Travel through time.** Ride down a 3D road from one event to the other, with the events in between popping up beside it. Drag to drive forward, back or look around. Tap a picture to stop and read about it, then drag it to spin it. The route map, the buttons and the arrow keys work too.
- **Play "Which came first?"** Questions get harder as your streak grows.
- **Put yourself on the timeline.** Add your birth year to measure from it and see how many of these events you have lived through. The year isn't saved or sent anywhere.
- **See the gap to the next event.** Search or filter by subject, and the gaps update to match the events shown.
- **Switch the ruler's scale.** "Stretched" makes every age visible. "True scale" shows how small human history is.

## Add an event

All the events are in [events.js](events.js). Copy a line, change it, and give it a new `id`. The order doesn't matter.

```js
{ id: 'moonlanding', name: 'First Moon landing', on: '1969-07-20', cat: 'know', note: 'Neil Armstrong and Buzz Aldrin land in the Sea of Tranquility.' },
```

Give each event one kind of date:

| Field | Meaning | Example |
|---|---|---|
| `ago` | Years ago | `66.04e6` |
| `bce` | Year BCE | `563` |
| `ce` | Year CE | `1453` |
| `on` | Exact day | `'1969-07-20'` |

To give it a picture, add its `id` to the `PICK` list in [art.js](art.js) with the name of a drawing. Without one it gets a scroll.

If a date is uncertain, add `err` with the possible error in years, and gaps are rounded to match. The notes at the top of the file explain the other fields.

## Run it on your computer

Download the files and open `index.html` in a browser. There is nothing to install or build.

## About the dates

Each date was checked against at least one published source in December 2026, mostly Wikipedia. Prehistoric dates are best estimates, and some early historical dates are traditional. For academic work, check a specialist source.

## Licence

[MIT](LICENSE)
