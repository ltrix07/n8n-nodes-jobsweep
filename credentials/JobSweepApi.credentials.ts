import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class JobSweepApi implements ICredentialType {
	name = 'jobSweepApi';

	displayName = 'JobSweep API';

	icon: Icon = { light: 'file:../icons/jobsweep.svg', dark: 'file:../icons/jobsweep.dark.svg' };

	documentationUrl = 'https://jobsweep.works/api/key';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description:
				'Optional. Without a key the API allows 50 requests a day per IP address. A free key is available at https://jobsweep.works/api/key.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://jobsweep.works/api/v1',
			url: '/platforms/freshness',
			method: 'GET',
		},
	};
}
