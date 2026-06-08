## Product Search & Filtering System

A Next.js App Router application that provides server-side product search, filtering, and pagination using a CSV file as the data source.

### Tech Stack
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Zod

### Architectural Decisions
- Server-side search and filtering

- All search, filtering, and pagination logic lives in the API layer rather than the client.

- The frontend acts as a thin UI layer that consumes /api/products, which keeps responsibilities clearly separated and avoids loading the full catalogue into the browser.

- This also makes the API reusable for other clients such as mobile apps or additional frontends.

- CSV parsing and in-memory caching

- The CSV file is parsed once server-side and normalized into typed product objects.

- The parsed dataset is cached in memory to avoid repeated filesystem access and parsing overhead on every request.

### During normalization:

- prices are converted to numbers
- availability is converted to booleans
- searchable text is precomputed and lowercased

This keeps request-time search logic relatively lightweight.

### Search implementation

Search is implemented using simple case-insensitive substring matching across:

- title
- description
- vendor

For the scope of this exercise, readability and maintainability felt more important than implementing advanced search behavior.

### Pagination

Pagination is implemented server-side using page-based pagination.

The API returns:

- paginated results
- total result count
- total pages

The full dataset is never returned to the client.

### Frontend architecture

The frontend is intentionally lightweight and focused on UI concerns only:

- search input
- filters
- loading/error states
- pagination controls

The frontend never searches or filters the raw dataset locally.

Search state is reflected in the URL so searches are shareable and browser navigation works naturally.

## What I Left Out and Why

#### Fuzzy Matching

I intentionally avoided fuzzy matching and advanced relevance scoring to keep the implementation focused and predictable.

For a production system, I would likely move toward indexed search with relevance weighting.

#### Redis / distributed caching

I chose not to introduce Redis because the current dataset and architecture do not require distributed caching yet.

An in-memory cache keeps the implementation simpler while still avoiding repeated CSV parsing.


## What I Would Do Differently With More Time

The current implementation uses in-memory linear scans, which works well for this project size but would eventually become inefficient as catalogue size and concurrency grow.

With more time, I would move search into a proper indexed search layer earlier in the architecture evolution.

My next step would likely be a database like PostgreSQL or a search engine like Elasticsearch, while keeping the API layer relatively unchanged.


---

## Running the Project

```
npm install
npm run dev
```
Then open:
```
http://localhost:3000
```