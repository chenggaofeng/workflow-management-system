import { CozeAPI } from '@coze/api';

const apiClient = new CozeAPI({
  token: process.env.COZE_API_TOKEN || '',
  baseURL: process.env.COZE_BASE_URL || 'https://api.coze.cn',
});

export async function runWorkflow(workflowId: string, parameters: Record<string, any>) {
  try {
    const response = await apiClient.workflows.runs.stream({
      workflow_id: workflowId,
      parameters,
    });
    
    return { success: true, data: response };
  } catch (error) {
    console.error('Coze workflow error:', error);
    return { success: false, error };
  }
}
