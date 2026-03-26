import {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class DualEntryApi implements ICredentialType {
  name = 'dualEntryApi';
  displayName = 'Dual Entry API';
  documentationUrl = 'https://docs.dualentry.com';

  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      description: 'Your Dual Entry API key (X-API-KEY)',
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        'X-API-KEY': '={{$credentials.apiKey}}',
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: 'https://api.dualentry.com',
      url: '/public/v1/invoices',
      method: 'GET',
    },
  };
}