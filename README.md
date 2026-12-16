# n8n-nodes-jobsweep

n8n community node for [JobSweep](https://jobsweep.works), an index of open jobs collected directly from company career sites: 3.6M jobs, 100,000+ career sites, about 99 applicant tracking systems, with duplicates merged into one job. Use it to search jobs, read the full posting, check whether a job link is still open, and monitor how fresh the index is.

The node has `usableAsTool` enabled, so you can give it to an n8n AI Agent.

## Installation

In n8n open **Settings → Community Nodes → Install**, enter `n8n-nodes-jobsweep` and confirm. See the [n8n community nodes guide](https://docs.n8n.io/integrations/community-nodes/installation/) for details. To use it as an AI Agent tool on a self-hosted instance, set `N8N_COMMUNITY_PACKAGES_ALLOW_TOOL_USAGE=true`.

## Operations

| Resource | Operation | API endpoint | Description |
| --- | --- | --- | --- |
| Job | Search | `GET /jobs` | Search deduplicated open jobs. Returns one item with `items`, `next_cursor` and `complete`. Use a Split Out node on `items` to get one item per job. |
| Job | Get | `GET /jobs/{id}` | One job with its source postings and history. |
| Job | Check Link | `GET /ghost-check` | Posting history for a job link: how long it has been open and whether the same title appeared at the company before. `report` is null when the link is not indexed. |
| Company | Search | `GET /companies` | Company name autocomplete with the number of active jobs. |
| Index | Stats | `GET /platforms/freshness` | Share of open postings last seen open at the source within 24 hours, 3 days and 7 days, overall and per platform. |
| Index | Coverage | `GET /platforms` | Every hiring platform with its status, career sites, active jobs and last successful crawl. |

### Job Search parameters

- **Query**: full-text, with `"quoted phrases"`, `OR`, `-exclude` and `(parentheses)`.
- **Page Size**: 1 to 100 (25 without an API key).
- Filters: Company, Location (comma-separated parts, all must match, for example `Germany, Berlin`), Work Mode (remote, hybrid, on-site, not stated), Employment Type, Platform (key such as `greenhouse`, see Index → Coverage), Posted After, Max Age (Days), Has Salary, Min Yearly Salary, Salary Currency, Include Closed, Cursor (`next_cursor` of the previous page).

## Credentials

The **JobSweep API** credential is optional. Without it the API allows 50 requests a day and 10 a minute per IP address. A free API key raises the limits and the page size: get one at [jobsweep.works/api/key](https://jobsweep.works/api/key). Paid plans are on [jobsweep.works/pricing](https://jobsweep.works/pricing). The key is sent as `Authorization: Bearer <key>`. The credential test calls `/platforms/freshness`.

## Links

- [JobSweep](https://jobsweep.works)
- [API documentation](https://jobsweep.works/api)
- [For AI agents](https://jobsweep.works/agents)
- [Pricing](https://jobsweep.works/pricing)

An example workflow is in [`examples/search-remote-jobs.json`](examples/search-remote-jobs.json).

## Development

```
npm install
npm run build
npm run lint
```

## License

[MIT](LICENSE)
