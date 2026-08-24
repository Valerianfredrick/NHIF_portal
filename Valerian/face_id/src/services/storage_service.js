/**
 * Storage Service - Manages NHIF User Profiles & Face Vector Biometric Templates
 * Simulates a secure Firestore backend with LocalStorage persistence.
 */

const STORAGE_KEY_USERS = 'nhif_biometric_users';
const STORAGE_KEY_SESSION = 'nhif_active_session';

export class StorageService {
  constructor() {
    this.initSeedData();
  }

  /**
   * Initializes seed demo users if database is empty
   */
  initSeedData() {
    const existing = localStorage.getItem(STORAGE_KEY_USERS);
    if (!existing) {
      const demoUsers = [
        {
          id: 'nhif-user-101',
          email: 'grace.wambui@health.go.ke',
          fullName: 'Grace Wambui Mwangi',
          nhifNumber: 'NHIF-7829-4102',
          phoneNumber: '+254 712 345 678',
          nationalId: '32984102',
          county: 'Nairobi Central',
          membershipType: 'SHA Principal Contributor',
          status: 'Active',
          photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
          biometricRegisteredAt: new Date().toISOString(),
          // Seed biometric 128D vector
          faceVector: this.createSeedVector('grace.wambui@health.go.ke'),
          dependents: [
            { name: 'Ethan Mwangi', relation: 'Son', age: 8, nhifSubId: 'NHIF-7829-4102-A' },
            { name: 'Sophia Mwangi', relation: 'Daughter', age: 5, nhifSubId: 'NHIF-7829-4102-B' }
          ],
          claims: [
            { id: 'CLM-9021', hospital: 'Kenyatta National Hospital', date: '2026-07-14', amount: 'KSh 14,500', status: 'Approved' },
            { id: 'CLM-8840', hospital: 'Nairobi Hospital', date: '2026-05-02', amount: 'KSh 32,000', status: 'Approved' }
          ],
          hospitals: [
            'Kenyatta National Hospital - Primary',
            'Aga Khan University Hospital - Specialist',
            'Mater Misericordiae Hospital - Outpatient'
          ]
        }
      ];
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(demoUsers));
    }
  }

  createSeedVector(seedKey) {
    const vector = new Array(128);
    let hash = 0;
    for (let i = 0; i < seedKey.length; i++) {
      hash = ((hash << 5) - hash) + seedKey.charCodeAt(i);
      hash |= 0;
    }
    let sumSq = 0;
    for (let i = 0; i < 128; i++) {
      const val = Math.sin(hash * 9999 + i * 1.618);
      vector[i] = val;
      sumSq += val * val;
    }
    const norm = Math.sqrt(sumSq) || 1.0;
    return vector.map(v => v / norm);
  }

  /**
   * Retrieves all registered users
   */
  getUsers() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_USERS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to read users:', e);
      return [];
    }
  }

  /**
   * Finds a registered user by email address
   * @param {string} email 
   */
  getUserByEmail(email) {
    if (!email) return null;
    const users = this.getUsers();
    return users.find(u => u.email.toLowerCase().trim() === email.toLowerCase().trim()) || null;
  }

  /**
   * Registers a new NHIF member with face biometric vector
   * @param {Object} memberData 
   * @param {number[]} faceVector 
   */
  registerUser(memberData, faceVector) {
    const users = this.getUsers();
    const cleanEmail = memberData.email.toLowerCase().trim();

    if (users.some(u => u.email.toLowerCase().trim() === cleanEmail)) {
      throw new Error(`Account with email ${cleanEmail} is already registered.`);
    }

    const newUser = {
      id: 'nhif-user-' + Math.floor(100000 + Math.random() * 900000),
      email: cleanEmail,
      fullName: memberData.fullName,
      nhifNumber: memberData.nhifNumber || ('NHIF-' + Math.floor(1000 + Math.random() * 9000) + '-' + Math.floor(1000 + Math.random() * 9000)),
      phoneNumber: memberData.phoneNumber || '+254 700 000 000',
      nationalId: memberData.nationalId || String(Math.floor(10000000 + Math.random() * 90000000)),
      county: memberData.county || 'Nairobi County',
      membershipType: 'SHA Standard Member',
      status: 'Active (Face ID Verified)',
      photoUrl: memberData.photoUrl || null,
      biometricRegisteredAt: new Date().toISOString(),
      faceVector: faceVector,
      dependents: memberData.dependents || [],
      claims: [
        { id: 'CLM-' + Math.floor(1000 + Math.random() * 9000), hospital: 'NHIF Accredited Facility', date: new Date().toISOString().split('T')[0], amount: 'KSh 0.00', status: 'Approved (Biometric Enrolled)' }
      ],
      hospitals: [
        'Kenyatta National Hospital',
        'Mbagathi District Hospital',
        'Aga Khan Hospital'
      ]
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
    return newUser;
  }

  /**
   * Updates an existing user's face biometric vector (Face Re-registration)
   * @param {string} email 
   * @param {number[]} newFaceVector 
   */
  updateUserFaceVector(email, newFaceVector) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.email.toLowerCase().trim() === email.toLowerCase().trim());
    
    if (index === -1) {
      throw new Error('User not found.');
    }

    users[index].faceVector = newFaceVector;
    users[index].biometricRegisteredAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
    
    // Update active session if logged in
    const active = this.getActiveSession();
    if (active && active.email.toLowerCase().trim() === email.toLowerCase().trim()) {
      active.faceVector = newFaceVector;
      active.biometricRegisteredAt = users[index].biometricRegisteredAt;
      this.setActiveSession(active);
    }

    return users[index];
  }

  /**
   * Active User Session Management
   */
  setActiveSession(user) {
    if (user) {
      localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY_SESSION);
    }
  }

  getActiveSession() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_SESSION);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  }

  clearSession() {
    localStorage.removeItem(STORAGE_KEY_SESSION);
  }
}
