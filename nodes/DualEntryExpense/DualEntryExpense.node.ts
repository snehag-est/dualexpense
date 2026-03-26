import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IDataObject,
	NodeOperationError,
} from 'n8n-workflow';

export class DualEntryExpense implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Dual Entry Expense',
		name: 'dualEntryExpense',
		icon: 'file:dualentry.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Create Direct Expenses in Dual Entry (v2 API)',
		defaults: {
			name: 'Dual Entry Expense',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'dualEntryApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				options: [
					{
						name: 'Create Expense',
						value: 'createExpense',
					},
				],
				default: 'createExpense',
			},

			// Required fields
			{
				displayName: 'Company ID',
				name: 'company_id',
				type: 'number',
				required: true,
				default: 0,
			},
			{
				displayName: 'Vendor ID',
				name: 'vendor_id',
				type: 'number',
				required: true,
				default: 0,
			},
			{
				displayName: 'Date',
				name: 'date',
				type: 'dateTime',
				required: true,
				default: '',
			},
			{
				displayName: 'Currency',
				name: 'currency_iso_4217_code',
				type: 'string',
				required: true,
				default: 'USD',
			},
			{
				displayName: 'Bank Amount',
				name: 'bank_or_credit_card_amount',
				type: 'number',
				required: true,
				default: 0,
			},
			{
				displayName: 'Account Number',
				name: 'account_number',
				type: 'number',
				required: true,
				default: 0,
			},

			// Line item
			{
				displayName: 'Line Amount',
				name: 'line_amount',
				type: 'number',
				required: true,
				default: 0,
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: 'Test expense',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		const credentials = await this.getCredentials('dualEntryApi');
		const apiKey = credentials.apiKey as string;

		for (let i = 0; i < items.length; i++) {
			try {
				const company_id = this.getNodeParameter('company_id', i) as number;
				const vendor_id = this.getNodeParameter('vendor_id', i) as number;
				const date = this.getNodeParameter('date', i) as string;
				const currency = this.getNodeParameter('currency_iso_4217_code', i) as string;
				const bankAmount = this.getNodeParameter('bank_or_credit_card_amount', i) as number;
				const accountNumber = this.getNodeParameter('account_number', i) as number;
				const lineAmount = this.getNodeParameter('line_amount', i) as number;
				const description = this.getNodeParameter('description', i) as string;

				const formattedDate = new Date(date).toISOString().split('T')[0];

				// ✅ FINAL BODY (v2 API)
			const body = {
  company_id,
  vendor_id,
  date: formattedDate,
  transaction_date: formattedDate,
  currency_iso_4217_code: currency,
  exchange_rate: "1.00",
  bank_or_credit_card_amount: String(bankAmount),
  account_number: accountNumber,
  memo: "",
  check_number: "",
  record_status: "posted",

  items: [
    {
      position: 1, // ✅ ADD THIS
      account_number: accountNumber,
      expense_description: description,
      rate: String(lineAmount),
      quantity: "1",
      bank_or_credit_card_amount: String(bankAmount),
    },
  ],
};
				// 🔍 Debug (optional)
				console.log('REQUEST BODY:', JSON.stringify(body, null, 2));

				const response = await this.helpers.httpRequest({
					method: 'POST',
					url: 'https://api.dualentry.com/public/v2/direct-expenses/',
					headers: {
						'X-API-KEY': apiKey,
						'Content-Type': 'application/json',
					},
					body,
					json: true,
				});

				returnData.push({
					json: response as IDataObject,
					pairedItem: { item: i },
				});
			} catch (error: any) {
				const err = error?.response?.data ?? error?.message ?? error;

				if (this.continueOnFail()) {
					returnData.push({
						json: { error: err },
						pairedItem: { item: i },
					});
					continue;
				}

				throw new NodeOperationError(
					this.getNode(),
					`Dual Entry API Error: ${JSON.stringify(err)}`,
					{ itemIndex: i },
				);
			}
		}

		return [returnData];
	}
}