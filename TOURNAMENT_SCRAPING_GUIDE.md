# Tournament Scraping Guide

## Using the Team Search Feature

The Scraper API now includes a powerful **Team Search** feature that makes it easy to find and follow specific teams across tournament pages.

### How It Works

1. **Navigate to the Web UI**: Open http://localhost:3000 in your browser
2. **Enter the Tournament URL**: Paste the tournament division page URL (e.g., the pool standings page)
3. **Enter Team Name**: In the "Team Name Search" field, type the team name you want to follow (e.g., "8th Express United")
4. **Configure Options** (optional):
   - Max Pages: How many pages to scrape (default: 10)
   - Max Depth: How deep to follow links (automatically set to 2 for team search)
5. **Click "Start Scraping"**

### Example: Scraping "8th Express United"

**URL:**
```
https://tourneymachine.com/Public/Results/Division.aspx?IDTournament=h20251008044512317ed98f587fa0a44&IDDivision=h2025100804472163652e901b7d35c47
```

**Team Name:**
```
8th Express United
```

**What Happens:**
1. The scraper loads the tournament division page (with all pool standings)
2. It searches for links containing "8th Express United"
3. It automatically follows those links to the team-specific page
4. It extracts the team's schedule, game times, opponents, and locations
5. Returns all data in JSON format

### CSS Selectors for Tournament Pages

The system automatically sets default selectors when you use team search:

```json
{
  "teamName": "h1, h2",
  "schedule": "table",
  "gameTime": "td",
  "opponent": "td",
  "location": "td"
}
```

You can customize these selectors for more specific data extraction.

### Finding CSS Selectors (Quick Guide)

#### Method 1: Browser DevTools (Easiest)
1. Right-click on the element you want to extract → **Inspect**
2. In DevTools, right-click the highlighted HTML → **Copy** → **Copy selector**
3. Paste into the CSS Selectors field

#### Method 2: Common Patterns
- Team names are usually in `<h1>` or `<h2>` tags
- Schedules are usually in `<table>` tags
- Links to team pages are in `<a>` tags
- Game info is usually in `<td>` (table cells) or `<div>` elements

### API Usage

You can also use the API directly:

```bash
curl -X POST http://localhost:3000/api/scrape \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://tourneymachine.com/Public/Results/Division.aspx?IDTournament=...",
    "config": {
      "teamSearch": "8th Express United",
      "followLinks": true,
      "maxDepth": 2,
      "maxPages": 20,
      "selectors": {
        "teamName": "h1, h2",
        "schedule": "table tr",
        "gameTime": "td:nth-child(2)",
        "location": "td:nth-child(3)",
        "opponent": "td:nth-child(4)"
      },
      "waitFor": "table"
    }
  }'
```

### Response Format

The API returns a job ID:

```json
{
  "jobId": "abc123-def456",
  "status": "queued",
  "statusUrl": "/api/jobs/abc123-def456",
  "resultsUrl": "/api/jobs/abc123-def456/results"
}
```

Check the status:
```bash
curl http://localhost:3000/api/jobs/abc123-def456
```

Get results (when completed):
```bash
curl http://localhost:3000/api/jobs/abc123-def456/results
```

### Tips for Better Results

1. **Be Specific with Team Names**: Use the exact text as it appears on the page
2. **Check the HTML**: If you're not getting results, inspect the page source to see the actual HTML structure
3. **Use Appropriate Max Depth**:
   - Depth 1: Just the starting page
   - Depth 2: Starting page + one level of links (perfect for tournament → team pages)
   - Depth 3+: Multiple levels (use cautiously to avoid scraping too much)
4. **Set Reasonable Max Pages**: Start with 10-20 to avoid overwhelming the system

### Tournament-Specific Examples

#### SportsEngine Tourney / TourneyMachine

**Division Page Structure:**
- Pool standings with team links
- Teams listed in tables
- Links go to team-specific pages with full schedules

**Recommended Settings:**
- Team Search: Enter the team name exactly as shown
- Max Depth: 2
- Max Pages: 10-15
- Wait For: `table` (ensures tables load before scraping)

#### Common Selectors for Different Data

| Data Type | Common Selector | Example |
|-----------|----------------|---------|
| Team Name | `h1, h2` | Gets main headings |
| Game Time | `td:contains("PM"), td:contains("AM")` | Cells with times |
| Location/Court | `td:contains("Court"), td:contains("Complex")` | Cells with locations |
| Opponent | `td` | Table cells (requires custom logic) |
| Score | `td:contains("-")` | Cells with score format |
| Full Schedule Table | `table` | Entire table |

### Troubleshooting

**Problem: No links found**
- Check that the team name matches exactly (case doesn't matter)
- Verify the team is actually listed on the starting page

**Problem: Wrong data extracted**
- Inspect the HTML to find the correct selectors
- Use more specific selectors (e.g., `table.schedule tr` instead of just `tr`)

**Problem: Job fails**
- Check the logs in the UI
- Verify the URL is accessible
- Try reducing maxPages or maxDepth

### Need Help?

Check the main [README.md](./README.md) for general usage instructions and troubleshooting.
