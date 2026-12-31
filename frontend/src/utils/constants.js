export const COMPLAINT_CATEGORIES = [
  { value: 'WATER_SUPPLY', label: 'Water Supply' },
  { value: 'ELECTRICITY', label: 'Electricity' },
  { value: 'ROAD_DAMAGE', label: 'Road Damage' },
  { value: 'GARBAGE_COLLECTION', label: 'Garbage Collection' },
  { value: 'DRAINAGE', label: 'Drainage' },
  { value: 'STREET_LIGHTS', label: 'Street Lights' },
  { value: 'PUBLIC_SAFETY', label: 'Public Safety' },
];

export const COMPLAINT_STATUSES = [
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'REJECTED', label: 'Rejected' },
];

export const PRIORITIES = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'CRITICAL', label: 'Critical' },
];

export const SERVICE_TYPES = [
  { value: 'WATER_CONNECTION', label: 'Water Connection', description: 'Apply for a new domestic or commercial water pipeline & smart meter.' },
  { value: 'ELECTRICITY_CONNECTION', label: 'Electricity Connection', description: 'Request new grid hookup, load upgrade, or meter replacement.' },
  { value: 'WASTE_COLLECTION', label: 'Waste Collection', description: 'Schedule special bulk waste, e-waste, or recyclables pickup.' },
  { value: 'ROAD_MAINTENANCE', label: 'Road Maintenance', description: 'Request resurfacing, speed breaker, or footpath repair.' },
  { value: 'STREETLIGHT_REPAIR', label: 'Streetlight Repair', description: 'Request LED upgrade, pole repair, or dusk-sensor maintenance.' },
];

export const SERVICE_REQUEST_STATUSES = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'REJECTED', label: 'Rejected' },
];

export const ROLE_LABELS = {
  ADMIN: 'Administrator',
  CITIZEN: 'Citizen',
  DEPARTMENT_OFFICER: 'Department Officer',
};
