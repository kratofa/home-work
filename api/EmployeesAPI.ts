import { APIRequestContext } from '@playwright/test';

export class EmployeesAPI {
  private request: APIRequestContext;
  private baseURL: string;
  private authToken: string;
  private employeesEndpoint: string;

  constructor(request: APIRequestContext) {
    this.request = request;
    
    // check for required environment variables - dont forget to set these up!
    const baseURL = process.env.BASE_URL;
    const authToken = process.env.AUTH_TOKEN;
    
    if (!baseURL || !authToken) {
      const missingVars = [];
      if (!baseURL) missingVars.push('BASE_URL');
      if (!authToken) missingVars.push('AUTH_TOKEN');
      
      throw new Error(
        `Missing required environment variables: ${missingVars.join(', ')}\n` +
        'Please create a .env file with:\n' +
        'BASE_URL=<your-api-base-url>\n' +
        'AUTH_TOKEN=<your-auth-token>'
      );
    }
    
    this.baseURL = baseURL;
    this.authToken = authToken;
    this.employeesEndpoint = `${this.baseURL}/Prod/api/Employees`;
  }

  private async handleResponse(response: any) {
    const body = await response.text();
    let data = null;
    
    try {
      data = body ? JSON.parse(body) : null;
    } catch (error) {
      // sometimes the API returns empty responses or invalid json
      console.log('Failed to parse JSON response:', body);
    }

    return {
      status: response.status(),
      statusText: response.statusText(),
      data,
      body,
    };
  }

  async createEmployee(employee: any) {
    const response = await this.request.post(this.employeesEndpoint, {
      headers: {
        'Authorization': this.authToken,
        'Content-Type': 'application/json',
      },
      data: employee,
    });

    return this.handleResponse(response);
  }

  async getAllEmployees() {
    const response = await this.request.get(this.employeesEndpoint, {
      headers: {
        'Authorization': this.authToken,
      },
    });

    return this.handleResponse(response);
  }

  async getEmployeeById(id: string) {
    const response = await this.request.get(`${this.employeesEndpoint}/${id}`, {
      headers: {
        'Authorization': this.authToken,
      },
    });

    return this.handleResponse(response);
  }

  async updateEmployee(employee: any) {
    const response = await this.request.put(this.employeesEndpoint, {
      headers: {
        'Authorization': this.authToken,
        'Content-Type': 'application/json',
      },
      data: employee,
    });

    return this.handleResponse(response);
  }

  async deleteEmployee(id: string) {
    const response = await this.request.delete(`${this.employeesEndpoint}/${id}`, {
      headers: {
        'Authorization': this.authToken,
      },
    });

    return this.handleResponse(response);
  }
}
