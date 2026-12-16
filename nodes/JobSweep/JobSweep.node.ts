import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';

const show = (resource: string, operation: string) => ({
	show: { resource: [resource], operation: [operation] },
});

export class JobSweep implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'JobSweep',
		name: 'jobSweep',
		icon: { light: 'file:../../icons/jobsweep.svg', dark: 'file:../../icons/jobsweep.dark.svg' },
		group: ['input'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Search open jobs from company career sites and check whether a job link is still open',
		defaults: {
			name: 'JobSweep',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'jobSweepApi',
				required: false,
			},
		],
		requestDefaults: {
			baseURL: 'https://jobsweep.works/api/v1',
			headers: {
				Accept: 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Company', value: 'company' },
					{ name: 'Index', value: 'index' },
					{ name: 'Job', value: 'job' },
				],
				default: 'job',
			},

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['job'] } },
				options: [
					{
						name: 'Check Link',
						value: 'checkLink',
						action: 'Check whether a job link is still open',
						description:
							'Posting history for a job link: how long it has been open and whether the same title appeared before',
						routing: {
							request: { method: 'GET', url: '/ghost-check' },
						},
					},
					{
						name: 'Get',
						value: 'get',
						action: 'Get a job',
						description: 'Get one job with its source postings and history',
						routing: {
							request: {
								method: 'GET',
								url: '=/jobs/{{$parameter["jobId"]}}',
							},
						},
					},
					{
						name: 'Search',
						value: 'search',
						action: 'Search jobs',
						description:
							'Search deduplicated open jobs. Returns a page with items and next_cursor.',
						routing: {
							request: { method: 'GET', url: '/jobs' },
						},
					},
				],
				default: 'search',
			},
			{
				displayName: 'Job ID',
				name: 'jobId',
				type: 'number',
				typeOptions: { minValue: 1 },
				required: true,
				default: 1,
				description: 'Job ID, as returned by Search',
				displayOptions: show('job', 'get'),
			},
			{
				displayName: 'URL',
				name: 'url',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://boards.greenhouse.io/company/jobs/123',
				description: 'Link to a job posting (apply or source link, or a JobSweep job link)',
				displayOptions: show('job', 'checkLink'),
				routing: { request: { qs: { url: '={{$value}}' } } },
			},
			{
				displayName: 'Query',
				name: 'query',
				type: 'string',
				default: '',
				description:
					'Full-text query: "quoted phrases", OR, -exclude and (parentheses). Empty means no text filter, newest first.',
				displayOptions: show('job', 'search'),
				routing: { request: { qs: { q: '={{$value || undefined}}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'pageSize',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 100 },
				default: 25,
				description:
					'Jobs per page: up to 100 with an API key, up to 25 without. Use the cursor filter for further pages.',
				displayOptions: show('job', 'search'),
				routing: { request: { qs: { limit: '={{$value}}' } } },
			},
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: show('job', 'search'),
				options: [
					{
						displayName: 'Company',
						name: 'company',
						type: 'string',
						default: '',
						description: 'Company name contains (case-insensitive)',
						routing: { request: { qs: { company: '={{$value}}' } } },
					},
					{
						displayName: 'Cursor',
						name: 'cursor',
						type: 'string',
						default: '',
						description: '"next_cursor" from the previous page',
						routing: { request: { qs: { cursor: '={{$value}}' } } },
					},
					{
						displayName: 'Employment Type',
						name: 'employment_type',
						type: 'options',
						options: [
							{ name: 'Contract', value: 'contract' },
							{ name: 'Full Time', value: 'full_time' },
							{ name: 'Internship', value: 'internship' },
							{ name: 'Other', value: 'other' },
							{ name: 'Part Time', value: 'part_time' },
							{ name: 'Temporary', value: 'temporary' },
						],
						default: 'full_time',
						routing: { request: { qs: { employment_type: '={{$value}}' } } },
					},
					{
						displayName: 'Has Salary',
						name: 'has_salary',
						type: 'boolean',
						default: true,
						description: 'Whether to return only jobs whose posting states a salary',
						routing: { request: { qs: { has_salary: '={{$value}}' } } },
					},
					{
						displayName: 'Include Closed',
						name: 'include_closed',
						type: 'boolean',
						default: true,
						description: 'Whether to include closed jobs',
						routing: { request: { qs: { include_closed: '={{$value}}' } } },
					},
					{
						displayName: 'Location',
						name: 'location',
						type: 'string',
						default: '',
						placeholder: 'Germany, Berlin',
						description:
							'Comma-separated parts, all must match: a country name, a US state name or code, or any text in the raw location',
						routing: { request: { qs: { location: '={{$value}}' } } },
					},
					{
						displayName: 'Max Age (Days)',
						name: 'max_age_days',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 3650 },
						default: 30,
						description:
							'Only jobs at most this many days old, by posting date or, without one, first-seen date',
						routing: { request: { qs: { max_age_days: '={{$value}}' } } },
					},
					{
						displayName: 'Min Yearly Salary',
						name: 'min_salary',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 10000000 },
						default: 50000,
						description:
							'Only jobs whose posted range reaches this yearly amount in the salary currency (USD unless set)',
						routing: { request: { qs: { min_salary: '={{$value}}' } } },
					},
					{
						displayName: 'Platform',
						name: 'platform',
						type: 'string',
						default: '',
						placeholder: 'greenhouse',
						description: 'Platform key. See Index > Coverage for the list.',
						routing: { request: { qs: { platform: '={{$value}}' } } },
					},
					{
						displayName: 'Posted After',
						name: 'posted_after',
						type: 'dateTime',
						default: '',
						description:
							'Only jobs posted after this time, or first seen by JobSweep after it when the platform gives no posting date',
						routing: {
							request: { qs: { posted_after: '={{new Date($value).toISOString()}}' } },
						},
					},
					{
						displayName: 'Salary Currency',
						name: 'salary_currency',
						type: 'string',
						default: '',
						placeholder: 'EUR',
						description: 'ISO 4217 code; only jobs with a salary in this currency',
						routing: { request: { qs: { salary_currency: '={{$value}}' } } },
					},
					{
						displayName: 'Work Mode',
						name: 'remote',
						type: 'options',
						options: [
							{ name: 'Hybrid', value: 'hybrid' },
							{ name: 'On-Site', value: 'onsite' },
							{ name: 'Remote', value: 'remote' },
							{ name: 'Not Stated', value: 'unknown' },
						],
						default: 'remote',
						routing: { request: { qs: { remote: '={{$value}}' } } },
					},
				],
			},

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['company'] } },
				options: [
					{
						name: 'Search',
						value: 'search',
						action: 'Search companies',
						description: 'Find companies by name',
						routing: {
							request: { method: 'GET', url: '/companies' },
						},
					},
				],
				default: 'search',
			},
			{
				displayName: 'Name',
				name: 'companyQuery',
				type: 'string',
				default: '',
				description: 'Company name contains',
				displayOptions: show('company', 'search'),
				routing: { request: { qs: { q: '={{$value || undefined}}' } } },
			},
			{
				displayName: 'Limit',
				name: 'companyLimit',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 50 },
				default: 10,
				description: 'Max number of results to return',
				displayOptions: show('company', 'search'),
				routing: { request: { qs: { limit: '={{$value}}' } } },
			},

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['index'] } },
				options: [
					{
						name: 'Coverage',
						value: 'coverage',
						action: 'Get platform coverage',
						description:
							'Every hiring platform with its status, career sites, active jobs and last successful crawl',
						routing: {
							request: { method: 'GET', url: '/platforms' },
						},
					},
					{
						name: 'Stats',
						value: 'stats',
						action: 'Get index freshness stats',
						description:
							'Share of open postings last seen open at the source within 24 hours, 3 days and 7 days, overall and per platform',
						routing: {
							request: { method: 'GET', url: '/platforms/freshness' },
						},
					},
				],
				default: 'stats',
			},
		],
	};
}
