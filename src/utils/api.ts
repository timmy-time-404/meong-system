import { projectId, publicAnonKey } from './supabase/info';
import { createClient } from './supabase/client';

const baseUrl = 'http://localhost:8000/make-server-5e5477a0';

// PERBAIKAN DI SINI: Tambahkan 'as any' untuk menghilangkan garis merah
const supabase = createClient() as any;

export class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('auth_token');
    }
    return this.token;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const token = this.getToken();
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(`${baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      if (response.status === 401) {
        console.error("[API] 401 Unauthorized.");
      }
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  // --- AUTH ---
  async signup(email: string, password: string, name: string, role: string = 'employee') {
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, role }),
    });
  }

  async getProfile() {
    return this.request('/auth/profile');
  }

  // --- EMPLOYEE ---
  async createEmployee(employee: any) {
    return this.request('/employees', {
      method: 'POST',
      body: JSON.stringify(employee),
    });
  }

  async getEmployees() {
    return this.request('/employees');
  }

  async getEmployee(id: string) {
    return this.request(`/employees/${id}`);
  }

  async updateEmployee(id: string, updates: any) {
    return this.request(`/employees/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteEmployee(id: string) {
    return this.request(`/employees/${id}`, {
      method: 'DELETE',
    });
  }

  // --- COMPETENCY ---
  async createCompetency(data: { code: string; name: string; description: string; category: string }) {
    return this.request('/competencies', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async setCompetencies(employeeId: string, competencies: any) {
    return this.request(`/competencies/${employeeId}`, {
      method: 'POST',
      body: JSON.stringify(competencies),
    });
  }
  
  // Alias untuk setEmployeeCompetencies
  async setEmployeeCompetencies(employeeId: string, competencies: any) {
    return this.setCompetencies(employeeId, competencies);
  }

  async getCompetencies(employeeId: string) {
    return this.request(`/competencies/${employeeId}`);
  }

  async getAllCompetencies() {
    return this.request('/competencies');
  }

  async getCompetencyGapStats() {
    return this.request('/analytics/competency-gap');
  }

  // --- JOB MATRIX (DENGAN SUPABASE CLIENT LANGSUNG) ---
  async getUniqueJobTitles() {
    const { data, error } = await supabase
      .from('employee_profiles')
      .select('job_title')
      .not('job_title', 'is', null);
      
    if (error) throw error;
    return [...new Set(data.map((item: any) => item.job_title))].sort();
  }

  async getJobStandards(jobTitle: string) {
    const { data, error } = await supabase
      .from('job_competency_standards')
      .select(`*, competency:competencies (id, name, category)`)
      .eq('job_title', jobTitle);
      
    if (error) throw error;
    return data;
  }

  async addJobStandard(jobTitle: string, competencyId: string, targetLevel: number) {
    const { data, error } = await supabase
      .from('job_competency_standards')
      .insert({
        job_title: jobTitle,
        competency_id: competencyId,
        target_level: targetLevel
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteJobStandard(id: string) {
    const { error } = await supabase
      .from('job_competency_standards')
      .delete()
      .eq('id', id);
    if (error) throw error;
  }

  // --- TRAINING ---
  async createTrainingRequest(request: any) {
    return this.request('/training-requests', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async getTrainingRequests() {
    return this.request('/training-requests');
  }

  async approveTrainingRequest(id: string, reason: string) {
    return this.request(`/training-requests/${id}/decision`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'approved', reason }),
    });
  }

  async rejectTrainingRequest(id: string, reason: string) {
    return this.request(`/training-requests/${id}/decision`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'rejected', reason }),
    });
  }

  async getTrainingCategories(parentId: string | null = null) {
    let query = supabase
      .from('training_categories')
      .select('*')
      .order('name');

    if (parentId) {
      query = query.eq('parent_id', parentId);
    } else {
      query = query.is('parent_id', null);
    }
    
    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  async getTrainingCourses(categoryId: string) {
    const { data, error } = await supabase
      .from('training_courses')
      .select('*')
      .eq('category_id', categoryId)
      .order('title');
      
    if (error) throw error;
    return data;
  }

  // --- DASHBOARD ---
  async getDashboardStats() {
    return this.request('/dashboard/stats');
  }
}

export const api = new ApiClient();