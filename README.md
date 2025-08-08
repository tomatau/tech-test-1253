# Artis - Live Spreadsheet

Real-time collaborative spreadsheet using Vite, React, AG-Grid, a BroadcastChannel, a Worker and function eval hacks.

[Demo video](./live-spreadsheet-demo.mp4)

## Running the Project

1. Install dependencies:

```bash
# could use...
proto install bun
```

2. Start the development server:

```bash
bun run dev
```

Or use the shell script if that's what floats your boat:

```bash
./dev.sh
```

## Testing the Functionality

### Real-time Collaboration

1. Open two browser windows/tabs and navigate to the application's URL.
2. Make changes in one spreadsheet.
3. The changes update in real-time in the other spreadsheet.

### Formulas

The spreadsheet supports basic formulas.

1. Enter a formula into a cell, for example: `=A1+B1*23**2/4`.
2. The cell will display the calculated result.
3. Update the values in cells `A1` or `B1`.
4. The cell containing the formula will update automatically.

## Notes

### Real-time Sync

The real-time collaboration feature uses a `BroadcastChannel`.
Restricting sync to users on the same machine and hostname.
It's also less capable than a `SharedWorker` which could optimise the communication.

### Formula Processing

Using the `Function` constructor is a dangerous solution and could result in issues for invalid calls. This was a quick way to cover operators.

### Sync issues

If two clients disagree on the sequence of events, new events could be introduced to a client that break the chain.

This has started with a linked list to partially address the issue.

One quick solution would be to re-apply the whole history (perform a sync action) on any client that receives an event that doesn't match the existing linked list.
