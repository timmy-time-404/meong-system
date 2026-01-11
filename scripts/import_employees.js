const fs = require('fs');
const XLSX = require('xlsx');
const { createClient } = require('@supabase/supabase-js');
const path = require('path');

// Gunakan path absolut agar aman dijalankan dari mana saja
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const FILE_PATH = path.resolve(__dirname, 'employees_data.xlsx');
const DEFAULT_PASSWORD = 'meongmms'; 
const EMAIL_DOMAIN = 'meong.system';

// --- THE MASTER DICTIONARY ---
const DICTIONARY = {
  OFFICE: {
    '01': 'MMSHO', '02': 'MMSHOsite', '03': 'MMSDPY', 
    '04': 'MMSEMW', '05': 'MMSMPM', '06': 'MMSPHD', '07': 'MMSPHU'
  },
  DEPT: {
    'AA': 'N/A', 'BP': 'Batching Plant', 'BT': 'Blasting/Painting',
    'CC': 'Project Control & Commercial', 'CE': 'Construction Engineering',
    'CH': 'Construction HSE', 'CI': 'Civil & Infrastructure',
    'CM': 'Construction Management', 'DE': 'Design Engineering',
    'EP': 'Electrical & Plumbing', 'EW': 'Earthworks',
    'GE': 'Geotechnical', 'HE': 'HSE',
    'HR': 'Human Resources & Management Development',
    'MA': 'Management', 'MC': 'Material Control',
    'MF': 'Mechanical, Piping and Fabrication', 'PC': 'Project Control',
    'PE': 'Project Estimate', 'PL': 'Plant',
    'QQ': 'QA/QC', 'RS': 'Rigging & Scaffolding', 'SU': 'Survey'
  },
  SECTION: {
    'HR': { '01': 'Compensation & Benefit', '02': 'General Affairs & Camp Service', '03': 'Human Resources', '04': 'Human Resources Operation', '05': 'Industrial Relation', '06': 'Organization & People Development', '07': 'Training & Development' },
    'CI': { '01': 'Civil Building', '02': 'Civil Concrete' },
    'CE': { '01': 'Construction Engineering' },
    'CH': { '01': 'Construction Environment', '02': 'Construction HSE', '03': 'Construction Safety' },
    'DE': { '01': 'Design Engineering' },
    'EW': { '01': 'Culvert', '02': 'Earthworks' },
    'EP': { '01': 'Electrical', '02': 'Plumbing' },
    'GE': { '01': 'Geotechnical' },
    'HE': { '01': 'HSE', '02': 'HSE Operation' },
    'MA': { '01': 'Management' },
    'MC': { '01': 'Material Control' },
    'MF': { '01': 'Mechanical', '02': 'Piping & Fabrication' },
    'PL': { '01': 'Plant' },
    'PC': { '01': 'Project Control' },
    'CC': { '01': 'Commercial', '02': 'Cost Control', '03': 'Project Control' },
    'PE': { '01': 'Project Estimate' },
    'QQ': { '01': 'Laboratory', '02': 'QA', '03': 'QA/QC', '04': 'QC' },
    'RS': { '01': 'Operator', '02': 'Rigging', '03': 'Scaffolding' },
    'SU': { '01': 'Survey', '02': 'Survey Operation' },
    'BT': { '01': 'Painting' }
  },
  GRADE: {
    '01': { label: 'Excom', role: 'super-admin' },
    '02': { label: 'General Manager', role: 'manager' },
    '03': { label: 'Senior Manager', role: 'manager' },
    '04': { label: 'Manager', role: 'manager' },
    '05': { label: 'Asst. Manager', role: 'manager' },
    '06': { label: 'Supervisor', role: 'staff' },
    '07': { label: 'Officer', role: 'staff' },
    '08': { label: 'Non-Staff', role: 'staff' }
  },
  // --- JOB TITLE MAPPING LENGKAP ---
  JOB: {
    'HR': { 
      '01': { '01': 'Payroll Supervisor' },
      '02': { '01': 'Administration', '02': 'Driver', '03': 'Baker', '04': 'Camp Maintenance', '05': 'Camp Service Officer', '06': 'Chief Cook', '07': 'Cooker', '08': 'Food Safety Officer', '09': 'General Affairs Admin', '10': 'General Affairs Officer', '11': 'General Affairs Superintendent', '12': 'General Affairs Supervisor', '13': 'Housekeeping', '14': 'Storage Kitchen', '15': 'Transport Coordinator' },
      '03': { '01': 'Human Resources Supervisor' },
      '04': { '01': 'IT Network Officer', '02': 'Human Resources Supervisor', '03': 'HSE Trainer', '04': 'Human Resources Officer', '05': 'Human Resources Superintendent', '06': 'Interpreter', '07': 'Project Administration Officer' },
      '05': { '01': 'Industrial Relation Supervisor' },
      '06': { '01': 'Organization Development', '02': 'Organization Development Officer' },
      '07': { '01': 'HSE Trainer', '02': 'Operation Trainer' }
    },
    'CI': { 
      '01': { '01': 'Administration', '02': 'Carpenter Foreman', '03': 'Civil & Infrastructure Superintendent', '04': 'Civil Admin', '05': 'Civil Carpenter', '06': 'Civil Foreman', '07': 'Civil Mason', '08': 'Civil Rebar', '09': 'Civil Supervisor', '10': 'Construction Superintendent', '11': 'Driver', '12': 'Earthwork Supervisor', '13': 'Electrical Instrument', '14': 'Masonry Foreman', '15': 'Mechanical Fitter', '16': 'Painting Foreman', '17': 'Plumbing Foreman', '18': 'Rebar Foreman' },
      '02': { '01': 'Administration', '02': 'Carpenter Foreman', '03': 'Civil Rebar', '04': 'Civil Supervisor', '05': 'Batching Plant', '06': 'Batching Plant Foreman', '07': 'Batching Plant Supervisor' }
    },
    'CC': { 
       '01': { '01': 'Administration', '02': 'Commercial Officer', '03': 'Expeditor Officer', '04': 'Finance Officer' },
       '02': { '01': 'Cost Control Officer', '02': 'Procurement Officer' },
       '03': { '01': 'Commercial Officer', '02': 'Procurement Officer', '03': 'Commercial Manager', '04': 'Project Control', '05': 'Project Control Engineer', '06': 'Project Control Officer' }
    },
    'CE': { 
       '01': { '01': 'Civil Structure Field Engineer', '02': 'Design Drafter', '03': 'Document Control', '04': 'Earthworks Field Engineer', '05': 'Electrical & Instrument Field Engineer', '06': 'Mechanical & Piping Field Engineer', '07': 'MEP Design Drafter', '08': 'Project Engineer', '09': 'QC Civil Inspector', '10': 'QC Electrical & Instrument Inspector', '11': 'QC Mechanical & Piping Inspector', '12': 'Survey', '13': 'Survey Supervisor' }
    },
    'CH': {
       '01': { '01': 'Environment Superintendent' },
       '02': { '01': 'HSE System Supervisor', '11': 'HSE Manager' },
       '03': { '01': 'HSE System Officer', '02': 'HSE System Superintendent' }
    },
    'DE': { 
       '01': { '01': 'Design Drafter', '02': 'Mechanical & Piping Field Engineer', '03': 'MEP Design Drafter', '04': '3D Modeler', '05': 'Civil Structure Design Engineer', '06': 'Designer Superintendent', '07': 'Design Engineering Manager', '08': 'Electrical Design Drafter', '09': 'Mechanical & Piping Design Engineer' }
    },
    'EW': { 
      '01': { '01': 'Civil Earthwork', '02': 'Earthwork (Timekeeper-Checker)', '03': 'Earthworks Supervisor', '04': 'Rigging & Lifting' },
      '02': { '01': 'Administration', '02': 'Civil Supervisor', '03': 'Driver', '04': 'Civil Earthwork', '05': 'Earthwork (Timekeeper-Checker)', '06': 'Earthworks Supervisor', '07': 'Rigging & Lifting', '08': 'Chainsaw Operator', '09': 'Construction Manager', '10': 'Culvert & Drainage Supervisor', '11': 'Earthworks Foreman', '12': 'Earthworks Superintendent', '13': 'Fuelman', '14': 'Heavy Equipment Foreman', '15': 'Tree cutting & Clearing Foreman' }
    },
    'EP': { 
       '01': { '01': 'Administration', '02': 'Electrical Instrument', '03': 'Plumbing Foreman', '04': 'Electrical Foreman', '05': 'Electrical Superintendent', '06': 'Electrical Supervisor', '07': 'Information Communication Technology', '08': 'IT Network Officer', '09': 'IT Supervisor', '10': 'IT Support Officer', '11': 'Plumbing' },
       '02': { '01': 'Plumbing', '02': 'Plumbing Supervisor' }
    },
    'GE': { 
       '01': { '01': 'QC Civil Inspector', '02': 'Geotechnical Engineer', '03': 'Laboratory Supervisor', '04': 'Laboratory Technician', '05': 'QC Earthwork Inspector', '06': 'Sr. Geotechnical Engineer', '07': 'Geotechnical Manager', '10': 'Geotechnical Manager' }
    },
    'HE': { 
      '01': { '01': 'HSE Officer', '02': 'HSE Superintendent' },
      '02': { '01': 'Administration', '02': 'Mechanical Fitter', '03': 'HSE Officer', '04': 'HSE Superintendent', '05': 'Environment Supervisor', '06': 'Health Safety Environment', '07': 'HSE Admin', '08': 'HSE Supervisor' }
    },
    'MA': { 
       '01': { '01': 'Construction Manager', '02': 'Deputy Project Manager', '03': 'Project Manager' }
    },
    'MC': { 
       '01': { '01': 'Administration', '02': 'Expeditor Officer', '03': 'Fuelman', '04': 'Expeditor Supervisor', '05': 'Material Control', '06': 'Material Control Foreman', '07': 'Material Control Supervisor' }
    },
    'MF': { 
       '01': { '01': 'Administration', '02': 'Driver', '03': 'Mechanical Fitter', '04': 'Mechanical & Piping Superintendent', '05': 'Mechanical Foreman', '06': 'Mechanical Supervisor', '07': 'Painting Blasting' },
       '02': { '01': 'Administration', '02': 'Driver', '03': 'Mechanical Fitter', '04': 'Mechanical & Piping Superintendent', '05': 'Pipe Fitter', '06': 'Piping & Fabrication Supervisor', '07': 'Welder', '08': 'Welding Foreman', '09': 'Piping & Fabrication Foreman', '10': 'Welder HDPE', '11': 'Welding Supervisor' }
    },
    'PL': { 
       '01': { '01': 'Administration', '02': 'Civil Carpenter', '03': 'Mechanical Fitter', '04': 'Welder', '05': 'Auto Electrician', '06': 'Maintenance Planner', '07': 'Plant Admin', '08': 'Plant Foreman', '09': 'Plant Maintenance', '10': 'Plant Superintendent', '11': 'Plant Supervisor' }
    },
    'PE': { 
       '01': { '01': 'Civil Structure - Earthwork Estimator', '02': 'Mechanical - Electrical-Piping Estimator', '03': 'Mechanical & Piping Estimator', '04': 'Estimate Manager' }
    },
    'QQ': { 
       '01': { '01': 'Batching Plant Foreman', '02': 'QC Civil Inspector', '03': 'Laboratory Technician', '04': 'Laboratory Engineer', '05': 'Laboratory Technician Foreman' },
       '02': { '01': 'Document Control' },
       '03': { '01': 'Administration', '02': 'Document Control', '03': 'QC Mechanical & Piping Inspector', '04': 'IT Superintendent', '05': 'QA Supervisor', '06': 'QA/QC Coordinator', '07': 'QC Engineer', '08': 'QA/QC Manager', '13': 'QA/QC Manager' },
       '04': { '01': 'QC Civil Inspector', '02': 'QC Electrical & Instrument Inspector', '03': 'QC Mechanical & Piping Inspector', '04': 'QA/QC Coordinator', '05': 'QC Inspector' }
    },
    'RS': { 
       '01': { '01': 'Heavy Equipment Operator' },
       '02': { '01': 'Rigging & Lifting', '02': 'Heavy Equipment Operator', '03': 'Rigging & Scaffolding Superintendent', '04': 'Rigging Foreman', '05': 'Rigging Supervisor', '06': 'Scaffolding', '07': 'Sr. Rigging & Scaffolding Supervisor' },
       '03': { '01': 'Rigging & Lifting', '02': 'Scaffolding', '03': 'Scaffolding Foreman', '04': 'Scaffolding Supervisor' }
    },
    'SU': { 
       '01': { '01': 'Survey Manager', '14': 'Survey Manager' },
       '02': { '01': 'Survey', '02': 'Survey Supervisor', '03': 'Survey Foreman', '04': 'Survey Superintendent' }
    },
    'BT': { 
       '01': { '01': 'Painting Blasting', '02': 'Blaster - Painter Foreman', '03': 'Blaster - Painter Supervisor' }
    }
  }
};

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error("\n❌ ERROR FATAL: Env tidak lengkap!");
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

function formatDate(excelDate) {
  if (!excelDate) return null;
  if (typeof excelDate === 'number') {
    const date = new Date(Math.round((excelDate - 25569) * 86400 * 1000));
    return date.toISOString().split('T')[0];
  }
  return String(excelDate).trim();
}

// --- OID DECODER ENGINE (FIXED: Support 18 & 19 Digits) ---
function parseOID(oid, excelJobTitle) {
  const cleanOID = oid.replace(/[^a-zA-Z0-9]/g, ''); 
  
  // UPDATE KRITIS: Terima panjang 18 ATAU 19 karakter
  if (cleanOID.length < 18 || cleanOID.length > 19) {
    return null;
  }

  const officeCode = cleanOID.substring(2, 4);
  const deptCode = cleanOID.substring(4, 6);
  const sectCode = cleanOID.substring(6, 8);
  const gradeCode = cleanOID.substring(8, 10);
  const jobCode = cleanOID.substring(10, 12);
  const yearCode = cleanOID.substring(12, 14);
  
  // UPDATE KRITIS: Ambil Unique Code dinamis
  const uniqueCode = cleanOID.substring(14); 

  const site = DICTIONARY.OFFICE[officeCode] || 'Unknown Site';
  const department = DICTIONARY.DEPT[deptCode] || 'Unknown Dept';
  
  let section = 'General';
  if (DICTIONARY.SECTION[deptCode] && DICTIONARY.SECTION[deptCode][sectCode]) {
    section = DICTIONARY.SECTION[deptCode][sectCode];
  }

  const gradeInfo = DICTIONARY.GRADE[gradeCode] || { label: 'Staff', role: 'staff' };
  let systemRole = gradeInfo.role;
  if (deptCode === 'HR' && systemRole === 'manager') systemRole = 'hr-admin';

  let finalJobTitle = excelJobTitle;
  if (!finalJobTitle) {
    if (DICTIONARY.JOB[deptCode] && 
        DICTIONARY.JOB[deptCode][sectCode] && 
        DICTIONARY.JOB[deptCode][sectCode][jobCode]) {
      finalJobTitle = DICTIONARY.JOB[deptCode][sectCode][jobCode];
    } else {
      finalJobTitle = `${gradeInfo.label}`;
      if (section !== 'General') finalJobTitle += ` - ${section}`;
    }
  }

  return {
    site, department, section, 
    job_title: finalJobTitle,
    role: systemRole,
    short_id: `${yearCode}${uniqueCode}`, // Short ID otomatis
    grade_code: gradeCode,
    grade_label: gradeInfo.label,
    join_year: `20${yearCode}`
  };
}

async function importData() {
  console.log('\n🚀 Memulai Smart Import v10.0 (Final)...');

  try {
    const workbook = XLSX.readFile(FILE_PATH);
    const sheetName = workbook.SheetNames[0];
    var rawData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
    console.log(`📄 Memproses ${rawData.length} baris data...`);
  } catch (e) {
    console.error("❌ Gagal membaca Excel:", e.message);
    return;
  }

  let successCount = 0;
  let failCount = 0;

  for (const row of rawData) {
    const fullName = row['Full Name'];
    let oid = String(row['OID'] || '').trim();
    const cleanOID = oid.replace(/[^a-zA-Z0-9]/g, '');

    if (!cleanOID) continue;

    const oidData = parseOID(cleanOID, row['Job Title']);
    
    // Fallback Short ID dari OID jika Excel kosong
    const shortId = String(row['Short ID'] || oidData?.short_id || '').trim();

    if (!oidData) {
      console.log(`❌ Skip: Gagal Decode ${fullName} (Len: ${cleanOID.length})`);
      failCount++;
      continue;
    }

    let joinDate = formatDate(row['Join Date']);
    if (!joinDate) joinDate = `${oidData.join_year}-01-01`;

    let email = row['Email'];
    if (!email) email = `${shortId}@${EMAIL_DOMAIN}`;

    try {
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: email, password: DEFAULT_PASSWORD, email_confirm: true,
        user_metadata: { full_name: fullName }
      });

      let userId;
      if (authError && authError.message.includes('already registered')) {
        const { data: existing } = await supabase.from('employee_profiles').select('id').eq('short_id', shortId).single();
        if (existing) userId = existing.id;
      } else if (authData?.user) {
        userId = authData.user.id;
      }

      if (!userId) { 
        failCount++; continue; 
      }

      const profileData = {
        id: userId,
        employee_id: shortId,
        full_name: fullName,
        organization_id: cleanOID,
        short_id: shortId,
        
        department: oidData.department,
        section: oidData.section,
        site_location: oidData.site,
        job_title: oidData.job_title,
        user_role: oidData.role,
        grade_code: oidData.grade_code,
        grade_label: oidData.grade_label,
        join_year: oidData.join_year,
        join_date: joinDate,

        external_manager_name: row['External Manager'] || null,
        external_manager_id: String(row['External Manager ID'] || '').trim() || null,
        manager_short_id_temp: String(row['Manager Short ID'] || '').trim()
      };

      const { error: dbError } = await supabase
        .from('employee_profiles')
        .upsert(profileData, { onConflict: 'id' });

      if (dbError) throw dbError;
      process.stdout.write('.'); 
      successCount++;

    } catch (err) {
      console.error(`\n❌ Error ${fullName}: ${err.message}`);
      failCount++;
    }
  }

  // Linking Manager
  console.log('\n\n🔄 Linking Hierarki...');
  const { data: employeesToLink } = await supabase
    .from('employee_profiles')
    .select('id, manager_short_id_temp')
    .not('manager_short_id_temp', 'is', null)
    .neq('manager_short_id_temp', '');

  if (employeesToLink && employeesToLink.length > 0) {
    const { data: idMap } = await supabase.from('employee_profiles').select('id, short_id');
    const shortIdToUuid = {};
    idMap.forEach(u => shortIdToUuid[u.short_id] = u.id);

    for (const emp of employeesToLink) {
      const managerUuid = shortIdToUuid[emp.manager_short_id_temp];
      if (managerUuid) {
        await supabase.from('employee_profiles').update({ manager_id: managerUuid }).eq('id', emp.id);
      }
    }
  }

  console.log(`\n🏁 SELESAI! Sukses: ${successCount}, Gagal: ${failCount}`);  
}

importData();