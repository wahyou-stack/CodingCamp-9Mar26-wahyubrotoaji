# Correctness Properties Reference

Quick reference for all 19 correctness properties defined in the design document.

## GreetingModule (Properties 1-2)

1. **Greeting Time Mapping**: For any hour (0-23), returns correct greeting
2. **Time Display Updates**: Display updates to reflect current time

## TimerModule (Properties 3-6)

3. **Timer Format Conversion**: Seconds (0-1500) → MM:SS format
4. **Timer Countdown Behavior**: Remaining seconds decreases by 1 per tick
5. **Timer Stop Preserves State**: Stop preserves remaining seconds
6. **Timer Reset Idempotence**: Reset always returns to 1500 seconds

## TodoModule (Properties 7-11)

7. **Todo Addition**: Non-empty text creates new todo, list length +1
8. **Todo Rendering Completeness**: All todos appear in rendered DOM
9. **Todo Edit Updates Text**: Edit updates text, preserves id and completed
10. **Todo Toggle Idempotence**: Toggle twice returns to original state
11. **Todo Deletion**: Delete removes todo from list and DOM

## StorageManager (Property 12)

12. **Todo Persistence Round Trip**: Save + load returns equivalent array

## LinksModule (Properties 13-16)

13. **Link Addition**: Non-empty name/URL creates new link, length +1
14. **Link Rendering Completeness**: All links appear in rendered DOM
15. **Link Click Behavior**: Click triggers openLink with correct URL
16. **Link Deletion**: Delete removes link from collection and DOM

## StorageManager (Properties 17-19)

17. **Link Persistence Round Trip**: Save + load returns equivalent array
18. **Storage Unavailable Graceful Degradation**: Operations succeed in memory
19. **Corrupted Data Recovery**: Invalid JSON returns empty array

## Tag Format

```javascript
// Feature: productivity-dashboard, Property {number}: {property_text}
```
