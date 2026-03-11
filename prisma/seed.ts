import {  PrismaClient, FormFieldTypes } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
import { faker } from '@faker-js/faker';

async function seedRegions(prisma: PrismaClient, adminId: string) {
  const regionsData = [
    { name: 'Addis Ababa' },
    { name: 'Afar' },
    { name: 'Amhara' },
    { name: 'Benishangul-Gumuz' },
    { name: 'Dire Dawa' },
    { name: 'Gambela' },
    { name: 'Harari' },
    { name: 'Oromia' },
    { name: 'Sidama' },
    { name: 'Somali' },
    { name: 'South Ethiopia Regional State' },
    { name: 'South West Ethiopia Peoples Region' },
    { name: 'Tigray' }
  ];

  for (const data of regionsData) {
    const existing = await prisma.region.findFirst({
      where: { name: data.name }
    });

    if (!existing) {
      await prisma.region.create({
        data: {
          ...data,
          createdById: adminId
        }
      });
      console.log(`Created region: ${data.name}`);
    } else {
      console.log(`Region ${data.name} already exists`);
    }
  }
}

async function seedBranches(prisma: PrismaClient, adminId: string) {
  const regions = await prisma.region.findMany();
  for (const region of regions) {
    for (let i = 1; i <= 2; i++) {
      const name = `${region.name} Branch ${i}`;
      const existing = await prisma.healthCareBranchs.findFirst({
        where: { name }
      });
      if (!existing) {
        await prisma.healthCareBranchs.create({
          data: {
            name,
            regionId: region.id,
            createdById: adminId
          }
        });
        console.log(`Created branch: ${name}`);
      } else {
        console.log(`Branch ${name} already exists`);
      }
    }
  }
}
  
async function seedUsers(prisma: PrismaClient, adminId: string) {
  const branches = await prisma.healthCareBranchs.findMany();
  for (const branch of branches) {
    for (let i = 1; i <= 3; i++) {
      const fullName = faker.person.fullName();
      const phoneNumber = faker.phone.number();
      const email = `${fullName.toLowerCase().replace(/\s+/g, '')}-${branch.name.toLowerCase().replace(/\s+/g, '')}${i}@seed.com`;
      const gender = faker.person.sex() === 'male' ? 'Male' : 'Female';
      const password = await bcrypt.hash('12345678', 10);
      const existing = await prisma.user.findFirst({
        where: {
          OR: [
            { email },
            { phoneNumber }
          ]
        }
      });
      if (!existing) {
        await prisma.user.create({
          data: {
            fullName,
            phoneNumber,
            email,
            gender,
            password,
            branchId: branch.id,
            createdById: adminId
          }
        });
        console.log(`Created user: ${fullName} for branch ${branch.name}`);
      } else {
        console.log(`User ${email} already exists`);
      }
    }
  }
}

async function seedConsultancyServices(prisma: PrismaClient, adminId: string) {
  const servicesData = [
    { name: 'Psychiatry', description: 'Mental health services', proficiency: 'Expert' },
    { name: 'Cardiology', description: 'Heart and cardiovascular care', proficiency: 'Expert' },
    { name: 'Neurology', description: 'Nervous system disorders', proficiency: 'Expert' },
    { name: 'Orthopedics', description: 'Musculoskeletal system', proficiency: 'Expert' },
    { name: 'Pediatrics', description: 'Child health', proficiency: 'Expert' },
    { name: 'Gynecology', description: 'Women\'s reproductive health', proficiency: 'Expert' },
    { name: 'Dermatology', description: 'Skin conditions', proficiency: 'Expert' },
    { name: 'Ophthalmology', description: 'Eye care', proficiency: 'Expert' },
    { name: 'ENT', description: 'Ear, nose, throat', proficiency: 'Expert' },
    { name: 'General Medicine', description: 'General health consultations', proficiency: 'Expert' },
  ];
  for (const data of servicesData) {
    const existing = await prisma.consultancyServices.findUnique({
      where: { name: data.name }
    });
    if (!existing) {
      await prisma.consultancyServices.create({
        data: {
          ...data,
          createdById: adminId,
          status: true
        }
      });
      console.log(`Created service: ${data.name}`);
    } else {
      console.log(`Service ${data.name} already exists`);
    }
  }
}
  
async function seedAssignSpecialists(prisma: PrismaClient) {
  const services = await prisma.consultancyServices.findMany();
  const availableUsers = await prisma.user.findMany({
    where: {
      consultancyServiceId: null,
      branchId: {
        not: null
      }
    }
  });
  if (availableUsers.length < services.length * 2) {
    console.log('Not enough users for specialists');
    return;
  }
  for (const service of services) {
    const shuffled = faker.helpers.shuffle(availableUsers);
    const specialists = shuffled.slice(0, 2);
    for (const specialist of specialists) {
      await prisma.user.update({
        where: { id: specialist.id },
        data: { consultancyServiceId: service.id }
      });
      console.log(`Assigned ${specialist.fullName} to ${service.name}`);
    }
  }
}

async function seedRequestFormConfirmationQuestions(prisma: PrismaClient, adminId: string) {
  const questionsData = [
    'Do you have fever?',
    'Do you have cough?',
    'Do you have headache?',
    'Do you have chest pain?',
    'Do you have shortness of breath?',
    'Do you have abdominal pain?',
    'Do you have nausea or vomiting?',
    'Do you have diarrhea?',
    'Do you have joint pain?',
    'Do you have skin rash?',
  ];
  for (const question of questionsData) {
    const existing = await prisma.requestFormConfirmationQuestion.findUnique({
      where: { question }
    });
    if (!existing) {
      await prisma.requestFormConfirmationQuestion.create({
        data: {
          question,
          createdById: adminId,
          status: true
        }
      });
      console.log(`Created question: ${question}`);
    } else {
      console.log(`Question ${question} already exists`);
    }
  }
}

async function seedRequestForms(prisma: PrismaClient, adminId: string) {
  const formDefinitions = [
    // Text fields
    { label: 'Patient Name', fieldType: 'Text' },
    { label: 'Guardian Name', fieldType: 'Text' },
    { label: 'Phone Number', fieldType: 'Text' },
    { label: 'Email Address', fieldType: 'Text' },
    { label: 'Street Address', fieldType: 'Text' },
    { label: 'Occupation', fieldType: 'Text' },
    { label: 'Chief Complaint', fieldType: 'Text' },
    { label: 'Onset Date', fieldType: 'Text' },
    { label: 'Duration', fieldType: 'Text' },
    { label: 'Severity', fieldType: 'Text' },
    { label: 'Location of Pain', fieldType: 'Text' },
    { label: 'Radiation', fieldType: 'Text' },
    { label: 'Quality of Pain', fieldType: 'Text' },
    { label: 'Associated Symptoms', fieldType: 'Text' },
    { label: 'Relieving Factors', fieldType: 'Text' },
    { label: 'Aggravating Factors', fieldType: 'Text' },
    { label: 'Past Medical History', fieldType: 'Text' },
    { label: 'Surgical History', fieldType: 'Text' },
    { label: 'Family History', fieldType: 'Text' },
    { label: 'Social History', fieldType: 'Text' },
    { label: 'Drug Allergies', fieldType: 'Text' },
    // TextArea fields
    { label: 'History of Present Illness', fieldType: 'TextArea' },
    { label: 'Review of Systems', fieldType: 'TextArea' },
    { label: 'Past Medical History Details', fieldType: 'TextArea' },
    { label: 'Family History Details', fieldType: 'TextArea' },
    { label: 'Social History Details', fieldType: 'TextArea' },
    { label: 'Medication History', fieldType: 'TextArea' },
    { label: 'Allergy Details', fieldType: 'TextArea' },
    { label: 'Symptom Progression', fieldType: 'TextArea' },
    { label: 'Additional Notes', fieldType: 'TextArea' },
    // Number fields
    { label: 'Age (years)', fieldType: 'Number' },
    { label: 'Temperature (°C)', fieldType: 'Number' },
    { label: 'Pulse Rate', fieldType: 'Number' },
    { label: 'Respiratory Rate', fieldType: 'Number' },
    { label: 'Systolic BP', fieldType: 'Number' },
    { label: 'Diastolic BP', fieldType: 'Number' },
    { label: 'Weight (kg)', fieldType: 'Number' },
    { label: 'Height (cm)', fieldType: 'Number' },
    { label: 'Pain Score (0-10)', fieldType: 'Number' },
    { label: 'Fever Days', fieldType: 'Number' },
    // Select fields
    { label: 'Gender', fieldType: 'Select', options: ['Male', 'Female', 'Other'] },
    { label: 'Marital Status', fieldType: 'Select', options: ['Single', 'Married', 'Divorced', 'Widowed'] },
    { label: 'Smoking Status', fieldType: 'Select', options: ['Current Smoker', 'Former Smoker', 'Never Smoker'] },
    { label: 'Alcohol Consumption', fieldType: 'Select', options: ['None', 'Occasional', 'Regular', 'Heavy'] },
    { label: 'Drug Use', fieldType: 'Select', options: ['None', 'Recreational', 'Prescription Misuse'] },
    { label: 'Blood Group', fieldType: 'Select', options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
    { label: 'Pain Type', fieldType: 'Select', options: ['Sharp', 'Dull', 'Burning', 'Aching', 'Cramping'] },
    { label: 'Onset Type', fieldType: 'Select', options: ['Sudden', 'Gradual'] },
    { label: 'Severity Level', fieldType: 'Select', options: ['Mild', 'Moderate', 'Severe', 'Extreme'] },
    { label: 'Relief Type', fieldType: 'Select', options: ['Rest', 'Position Change', 'Heat/Cold', 'Over-the-counter meds'] },
    // Radio fields
    { label: 'Fever', fieldType: 'Radio', options: ['Yes', 'No'] },
    { label: 'Cough', fieldType: 'Radio', options: ['Yes', 'No'] },
    { label: 'Headache', fieldType: 'Radio', options: ['Yes', 'No'] },
    { label: 'Chest Pain', fieldType: 'Radio', options: ['Yes', 'No'] },
    { label: 'Shortness of Breath', fieldType: 'Radio', options: ['Yes', 'No'] },
    { label: 'Abdominal Pain', fieldType: 'Radio', options: ['Yes', 'No'] },
    { label: 'Nausea/Vomiting', fieldType: 'Radio', options: ['Yes', 'No'] },
    { label: 'Diarrhea', fieldType: 'Radio', options: ['Yes', 'No'] },
    // CheckBox and MultiSelect
    { label: 'Comorbidities', fieldType: 'CheckBox', options: ['Hypertension', 'Diabetes Mellitus', 'Asthma', 'COPD', 'TB History', 'Heart Disease', 'Stroke History', 'Cancer History'] },
    { label: 'Current Medications', fieldType: 'MultiSelect', options: ['Paracetamol', 'Ibuprofen', 'Amoxicillin', 'Metformin', 'Amlodipine', 'Losartan'] },
    { label: 'Known Allergies', fieldType: 'MultiSelect', options: ['Penicillin', 'Aspirin', 'Latex', 'Nuts', 'Shellfish'] },
    { label: 'Comorbid Conditions', fieldType: 'MultiSelect', options: ['Hypertension', 'Diabetes', 'Asthma', 'COPD'] },
    { label: 'Present Symptoms', fieldType: 'MultiSelect', options: ['Fever', 'Cough', 'Headache', 'Chest Pain', 'Fatigue'] },
    // File fields
    { label: 'Photo ID', fieldType: 'File' },
    { label: 'Previous Prescription', fieldType: 'File' },
    { label: 'Recent Lab Report', fieldType: 'File' },
    { label: 'X-Ray Image', fieldType: 'File' },
    { label: 'Ultrasound Report', fieldType: 'File' },
  ];

  for (const def of formDefinitions) {
    const existing = await prisma.requestForm.findUnique({
      where: { label: def.label }
    });
    if (!existing) {
      const form = await prisma.requestForm.create({
        data: {
          label: def.label,
          fieldType: def.fieldType as any,
          createdById: adminId,
          status: true
        }
      });
      console.log(`Created form: ${def.label} (${def.fieldType})`);
      if (def.options && def.options.length > 0) {
        for (const optionName of def.options) {
          await prisma.requestFormOptions.create({
            data: {
              optionName,
              requestFormId: form.id,
              status: true,
              createdById: adminId
            }
          });
        }
        console.log(`  Seeded ${def.options.length} options for ${def.label}`);
      }
    } else {
      console.log(`Form ${def.label} already exists`);
    }
  }
}

 
async function seedConsultancyRequestSections(prisma: PrismaClient, adminId: string) {
  const sectionsData = [
    { name: 'History', order: 1 },
    { name: 'Physical Examination', order: 2 },
    { name: 'Drug Examination', order: 3 },
    { name: 'Other Examination', order: 4 },
  ];

  for (const data of sectionsData) {
    const existing = await prisma.consultancyRequestSections.findFirst({
      where: { name: data.name }
    });

    if (!existing) {
      await prisma.consultancyRequestSections.create({
        data: {
          ...data,
          createdById: adminId,
          status: true
        }
      });
      console.log(`Created section: ${data.name}`);
    } else {
      console.log(`Section ${data.name} already exists`);
    }
  }
}

async function seedConsultancyServiceSectionForms(prisma: PrismaClient, adminId: string) {
  const services = await prisma.consultancyServices.findMany();
  const sections = await prisma.consultancyRequestSections.findMany();
  const forms = await prisma.requestForm.findMany();
  const confQuestions = await prisma.requestFormConfirmationQuestion.findMany();

  for (const service of services) {
    for (const section of sections) {
      const numForms = faker.number.int({ min: 2, max: 6 });
      const shuffledForms = faker.helpers.shuffle(forms);
      const selectedForms = shuffledForms.slice(0, numForms);

      for (let i = 0; i < selectedForms.length; i++) {
        const form = selectedForms[i];
        const existing = await prisma.consultancyServiceSectionForms.findFirst({
          where: {
            consultancyServiceId: service.id,
            sectionId: section.id,
            formId: form.id
          }
        });

        if (!existing) {
          const confQuestion = faker.datatype.boolean({ probability: 0.3 })
            ? faker.helpers.arrayElement(confQuestions)
            : null;

          await prisma.consultancyServiceSectionForms.create({
            data: {
              sectionId: section.id,
              formId: form.id,
              consultancyServiceId: service.id,
              confirmationQuestionId: confQuestion?.id || null,
              order: i + 1,
              isRequired: faker.datatype.boolean(),
              status: true,
              createdById: adminId
            }
          });
          console.log(`Created section form for ${service.name} - ${section.name} - ${form.label}`);
        }
      }
    }
  }
}

async function seedInvestigations(prisma: PrismaClient, adminId: string) {
  const topNames = [
    'Blood Tests',
    'Urine Analysis',
    'Imaging Studies',
    'Stool Tests',
    'Other Labs'
  ];

  const tops: any[] = [];
  for (const name of topNames) {
    const inv = await prisma.investigations.upsert({
      where: { name },
      update: {},
      create: {
        name,
        isLastForm: false,
        createdById: adminId,
        status: true
      }
    });
    tops.push(inv);
    console.log(`Created top investigation: ${name}`);
  }

  const childrenData = [
    { parentIndex: 0, names: ['CBC', 'Blood Chemistry', 'ESR', 'CRP', 'Liver Function Test'] },
    { parentIndex: 1, names: ['Urinalysis', 'Urine Culture', 'Urine Microscopy'] },
    { parentIndex: 2, names: ['X-Ray Chest', 'Ultrasound Abdomen', 'CT Scan Head', 'MRI Spine'] },
    { parentIndex: 3, names: ['Stool Culture', 'Occult Blood', 'Parasitology'] },
    { parentIndex: 4, names: ['ECG', 'Echocardiogram', 'ABG'] }
  ];

  for (const cat of childrenData) {
    const parent = tops[cat.parentIndex];
    for (const name of cat.names) {
      await prisma.investigations.upsert({
        where: { name },
        update: {},
        create: {
          name,
          parentInvestgationId: parent.id,
          isLastForm: true,
          createdById: adminId,
          status: true
        }
      });
      console.log(`Created child investigation: ${name} under ${parent.name}`);
    }
  }
}

async function seedPatients(prisma: PrismaClient) {
  const branches = await prisma.healthCareBranchs.findMany();
  const branchUsers = await prisma.user.findMany({
    where: { branchId: { not: null } }
  });
  const regions = await prisma.region.findMany();

  for (let i = 0; i < 20; i++) {
    const branch = faker.helpers.arrayElement(branches);
    const createdBy = faker.helpers.arrayElement(
      branchUsers.filter((u: any) => u.branchId === branch.id)
    );
    const region = faker.helpers.arrayElement(regions);

    const firstName = faker.person.firstName();
    const middleName = faker.person.middleName();
    const lastName = faker.person.lastName();
    const phoneNumber = faker.phone.number();
    const primaryDoctor = faker.person.fullName();
    const dob = faker.date.past({ years: 60 });
    const gender = faker.person.sex() === 'male' ? 'Male' : 'Female';
    const zone = faker.location.city();
    const woreda = faker.location.street();
    const city = faker.location.city();

    await prisma.patients.create({
      data: {
        firstName,
        middleName,
        lastName,
        phoneNumber,
        primaryDoctor,
        dob,
        gender: gender as any,
        regionId: region.id,
        branchId: branch.id,
        zone,
        woreda,
        city,
        createdById: createdBy.id
      }
    });
    console.log(`Created patient: ${firstName} ${lastName} at ${branch.name}`);
  }
}

async function seedConsultancyRequests(prisma: PrismaClient, adminId: string) {
  const patients = await prisma.patients.findMany();
  const services = await prisma.consultancyServices.findMany();
  const branchUsers = await prisma.user.findMany({ where: { branchId: { not: null } } });
  const specialists = await prisma.user.findMany({ where: { consultancyServiceId: { not: null } } });
  const leafInvestigations = await prisma.investigations.findMany({ where: { isLastForm: true } });

  const serviceSectionForms = await prisma.consultancyServiceSectionForms.findMany({
    include: {
      form: true,
      confirmationForm: true
    }
  });

  // Group section forms by service
  const sectionFormsByService: { [key: string]: any[] } = {};
  for (const ssf of serviceSectionForms) {
    if (!sectionFormsByService[ssf.consultancyServiceId]) {
      sectionFormsByService[ssf.consultancyServiceId] = [];
    }
    sectionFormsByService[ssf.consultancyServiceId].push(ssf);
  }

  const statuses = ['Created', 'Submitted', 'Assigned', 'LabRequested', 'LabResultSubmitted', 'Completed'] as const;
  const numRequests = 100;

  for (let i = 0; i < numRequests; i++) {
    const patient = faker.helpers.arrayElement(patients);
    const service = faker.helpers.arrayElement(services);
    const createdByCandidates = branchUsers.filter((u: any) => u.branchId === patient.branchId);
    if (createdByCandidates.length === 0) continue;
    const createdBy = faker.helpers.arrayElement(createdByCandidates);
    const specialistCandidates = specialists.filter((s: any) => s.consultancyServiceId === service.id);
    const specialist = specialistCandidates.length > 0 ? faker.helpers.arrayElement(specialistCandidates) : null;

    const status = faker.helpers.arrayElement(statuses);
    const requestData: any = {
      patientId: patient.id,
      branchId: patient.branchId,
      consultancyServiceId: service.id,
      requestStatus: status,
      createdById: createdBy.id,
    };

    if (['Assigned', 'LabRequested', 'LabResultSubmitted', 'Completed'].includes(status)) {
      if (specialist) {
        requestData.specialistAssignedToId = specialist.id;
      }
    }

    if (status === 'Completed' && specialist) {
      requestData.prescriptionDiagnosis = faker.lorem.sentence();
      requestData.prescriptionRecommendation = faker.lorem.paragraph();
      requestData.prescriptionRefrerral = faker.datatype.boolean() ? faker.lorem.sentence() : null;
      requestData.prescriptionDrug = faker.helpers.arrayElements(
        ['Paracetamol', 'Ibuprofen', 'Amoxicillin', 'Metformin', 'Amlodipine', 'Losartan', 'Atenolol'],
        faker.number.int({ min: 1, max: 5 })
      );
    }

    const request = await prisma.consultancyRequests.create({ data: requestData });
    console.log(`Created consultancy request ${request.id.slice(-8)} for patient ${patient.firstName} ${patient.lastName} (${service.name}, ${status})`);

    // Seed form data and confirmations
    const serviceForms = sectionFormsByService[service.id] || [];
    for (const ssf of serviceForms) {
      const formDataValue = faker.lorem.words(3);
      const fileTypeValue = ssf.form?.fieldType === 'File' ? 'pdf' : null;

      await prisma.consultancyRequestFormData.create({
        data: {
          consultancyRequestId: request.id,
          sectionFormId: ssf.id,
          formData: formDataValue,
          fileType: fileTypeValue
        }
      });

      if (ssf.confirmationQuestionId) {
        await prisma.consultancyRequestFormQuestionConfirmation.create({
          data: {
            consultancyRequestId: request.id,
            confirmationQuestionId: ssf.confirmationQuestionId,
            fileType: 'pdf'
          }
        });
      }
    }

    // Random investigation requests
    const numInv = faker.number.int({ min: 0, max: 3 });
    for (let j = 0; j < numInv; j++) {
      const inv = faker.helpers.arrayElement(leafInvestigations);
      await prisma.consultancyRequestInvestigations.create({
        data: {
          consultancyRequestId: request.id,
          investigationId: inv.id,
          requestDescription: faker.lorem.sentence(),
          createdById: createdBy.id
        }
      });
    }
  }
}

/**
 * Seeds consultancy request form data for a specific ConsultancyRequest ID.
 * Generates random data based on form field configurations:
 * - Text/TextArea: Random text
 * - Number: Random numbers
 * - Select/Radio: Random single option from related options
 * - CheckBox/MultiSelect: Random multiple options from related options
 * - File: Uses provided storage key path
 */
async function seedConsultancyRequestFormData(prisma: PrismaClient, consultancyRequestId: string): Promise<void> {
  // Constants
  const DEFAULT_FILE_STORAGE_KEY = 'consultancy-requests/c038da3f-fbe7-4d13-a863-df315ed57ae7/2079534f-ad7e-4bd0-b608-72db5285488c-1773169326852';
  
  // Get the consultancy request
  const consultancyRequest = await prisma.consultancyRequests.findUnique({
    where: { id: consultancyRequestId },
    include: {
      consultancyService: true
    }
  });

  if (!consultancyRequest) {
    throw new Error(`ConsultancyRequest with ID ${consultancyRequestId} not found`);
  }

  console.log(`Seeding form data for consultancy request ${consultancyRequestId.slice(-8)} (${consultancyRequest.consultancyService.name})`);

  // Get all section forms for this service
  const serviceSectionForms = await prisma.consultancyServiceSectionForms.findMany({
    where: {
      consultancyServiceId: consultancyRequest.consultancyServiceId,
      status: true
    },
    include: {
      form: {
        include: {
          requestFormOptions: true
        }
      }
    },
    orderBy: {
      order: 'asc'
    }
  });

  console.log(`Found ${serviceSectionForms.length} section forms to populate`);

  // Process each section form
  for (const sectionForm of serviceSectionForms) {
    const form = sectionForm.form;
    const fieldType = form.fieldType as FormFieldTypes;
    const options = form.requestFormOptions || [];

    let formData: string | null = null;
    let fileType: string | null = null;

    switch (fieldType) {
      case 'Text':
        formData = generateRandomText(form.label);
        break;

      case 'TextArea':
        formData = generateRandomTextArea();
        break;

      case 'Number':
        formData = generateRandomNumber(form.label);
        break;

      case 'Select':
        formData = generateRandomSelectOption(options);
        break;

      case 'Radio':
        formData = generateRandomRadioOption(options);
        break;

      case 'CheckBox':
        formData = generateRandomCheckBoxOptions(options);
        break;

      case 'MultiSelect':
        formData = generateRandomMultiSelectOptions(options);
        break;

      case 'File':
        // For File type, use the provided storage key
        formData = DEFAULT_FILE_STORAGE_KEY;
        fileType = 'pdf';
        break;

      default:
        formData = faker.lorem.words(3);
    }

    // Create or update the form data
    // First check if there's already existing data
    const existingData = await prisma.consultancyRequestFormData.findFirst({
      where: {
        consultancyRequestId,
        sectionFormId: sectionForm.id
      }
    });

    if (existingData) {
      // Update existing data
      await prisma.consultancyRequestFormData.update({
        where: { id: existingData.id },
        data: {
          formData,
          fileType
        }
      });
      console.log(`  Updated ${form.label}: ${formData ? formData.substring(0, 50) : 'null'}`);
    } else {
      // Create new data
      await prisma.consultancyRequestFormData.create({
        data: {
          consultancyRequestId,
          sectionFormId: sectionForm.id,
          formData,
          fileType
        }
      });
      console.log(`  Created ${form.label}: ${formData ? formData.substring(0, 50) : 'null'}`);
    }
  }

  // Also seed confirmation questions if they exist
  const sectionFormsWithConfirmations = serviceSectionForms.filter(ssf => ssf.confirmationQuestionId);
  
  for (const sectionForm of sectionFormsWithConfirmations) {
    const existingConfirmation = await prisma.consultancyRequestFormQuestionConfirmation.findFirst({
      where: {
        consultancyRequestId,
        confirmationQuestionId: sectionForm.confirmationQuestionId!
      }
    });

    if (!existingConfirmation) {
      await prisma.consultancyRequestFormQuestionConfirmation.create({
        data: {
          consultancyRequestId,
          confirmationQuestionId: sectionForm.confirmationQuestionId!,
          fileType: 'pdf'
        }
      });
      console.log(`  Created confirmation question data`);
    }
  }

  console.log(`✅ Completed seeding form data for consultancy request ${consultancyRequestId.slice(-8)}`);
}

// Helper functions for generating random form data based on field types

function generateRandomText(label: string): string {
  // Generate context-aware random text based on label
  const labelLower = label.toLowerCase();
  
  if (labelLower.includes('name')) {
    return faker.person.fullName();
  }
  if (labelLower.includes('phone') || labelLower.includes('number')) {
    return faker.phone.number();
  }
  if (labelLower.includes('email')) {
    return faker.internet.email();
  }
  if (labelLower.includes('address') || labelLower.includes('street')) {
    return faker.location.streetAddress();
  }
  if (labelLower.includes('occupation')) {
    return faker.person.jobTitle();
  }
  if (labelLower.includes('city')) {
    return faker.location.city();
  }
  if (labelLower.includes('duration')) {
    return faker.number.int({ min: 1, max: 30 }) + ' days';
  }
  if (labelLower.includes('date') || labelLower.includes('onset')) {
    return faker.date.recent({ days: 30 }).toISOString().split('T')[0];
  }
  
  return faker.lorem.words({ min: 1, max: 5 });
}

function generateRandomTextArea(): string {
  return faker.lorem.sentences({ min: 2, max: 5 });
}

function generateRandomNumber(label: string): string {
  const labelLower = label.toLowerCase();
  
  if (labelLower.includes('age')) {
    return faker.number.int({ min: 18, max: 80 }).toString();
  }
  if (labelLower.includes('temperature')) {
    return faker.number.float({ min: 36.0, max: 38.5, fractionDigits: 1 }).toString();
  }
  if (labelLower.includes('pulse') || labelLower.includes('rate')) {
    return faker.number.int({ min: 60, max: 100 }).toString();
  }
  if (labelLower.includes('blood pressure') || labelLower.includes('bp') || labelLower.includes('systolic')) {
    return faker.number.int({ min: 100, max: 160 }).toString();
  }
  if (labelLower.includes('diastolic')) {
    return faker.number.int({ min: 60, max: 100 }).toString();
  }
  if (labelLower.includes('weight')) {
    return faker.number.int({ min: 45, max: 120 }).toString();
  }
  if (labelLower.includes('height')) {
    return faker.number.int({ min: 150, max: 200 }).toString();
  }
  if (labelLower.includes('pain') && labelLower.includes('score')) {
    return faker.number.int({ min: 1, max: 10 }).toString();
  }
  if (labelLower.includes('fever') && labelLower.includes('day')) {
    return faker.number.int({ min: 1, max: 14 }).toString();
  }
  if (labelLower.includes('respiratory')) {
    return faker.number.int({ min: 12, max: 24 }).toString();
  }
  
  return faker.number.int({ min: 1, max: 100 }).toString();
}

function generateRandomSelectOption(options: any[]): string | null {
  if (!options || options.length === 0) {
    return faker.lorem.word();
  }
  return faker.helpers.arrayElement(options).optionName;
}

function generateRandomRadioOption(options: any[]): string | null {
  if (!options || options.length === 0) {
    return faker.datatype.boolean() ? 'Yes' : 'No';
  }
  return faker.helpers.arrayElement(options).optionName;
}

function generateRandomCheckBoxOptions(options: any[]): string | null {
  if (!options || options.length === 0) {
    return null;
  }
  // Select 1-3 random options
  const numSelections = faker.number.int({ min: 1, max: Math.min(3, options.length) });
  const selectedOptions = faker.helpers.arrayElements(options, numSelections);
  return JSON.stringify(selectedOptions.map((o: any) => o.optionName));
}

function generateRandomMultiSelectOptions(options: any[]): string | null {
  if (!options || options.length === 0) {
    return null;
  }
  // Select 1-4 random options
  const numSelections = faker.number.int({ min: 1, max: Math.min(4, options.length) });
  const selectedOptions = faker.helpers.arrayElements(options, numSelections);
  return JSON.stringify(selectedOptions.map((o: any) => o.optionName));
}

async function main() {

    /*seedConsultancyRequestFormData(prisma,"c038da3f-fbe7-4d13-a863-df315ed57ae7");
    if(2>1)
      {
        return;
      } */
    const permissions = [
      {name:'view-user',group:'User Management',type:'admin'}, 
      {name:'create-user',group:'User Management',type:'admin'}, 
      {name:'update-user',group:'User Management',type:'admin'}, 
      {name:'enable-disable-user',group:'User Management',type:'admin'}, 
      {name:'delete-user',group:'User Management',type:'admin'}, 
      {name:'assign-role-user',group:'User Management',type:'admin'}, 

      {name:'view-role',group:'Role Management',type:'admin'}, 
      {name:'create-role',group:'Role Management',type:'admin'}, 
      {name:'update-role',group:'Role Management',type:'admin'}, 
      {name:'delete-role',group:'Role Management',type:'admin'}, 
      {name:'assign-permission-role',group:'Role Management',type:'admin'}, 
      
      {name:'view-region',group:'Region Management',type:'admin'}, 
      {name:'create-region',group:'Region Management',type:'admin'}, 
      {name:'update-region',group:'Region Management',type:'admin'}, 
      {name:'delete-region',group:'Region Management',type:'admin'}, 
      

      {name:'view-branch',group:'HealthCare Branch Management',type:'admin'}, 
      {name:'create-branch',group:'HealthCare Branch Management',type:'admin'}, 
      {name:'update-branch',group:'HealthCare Branch Management',type:'admin'}, 
      {name:'delete-branch',group:'HealthCare Branch Management',type:'admin'}, 
      
      
      {name:'view-consultancy-services',group:'Consultancy Services Management',type:'admin'},
      {name:'create-consultancy-services',group:'Consultancy Services Management',type:'admin'},
      {name:'update-consultancy-services',group:'Consultancy Services Management',type:'admin'},
      {name:'delete-consultancy-services',group:'Consultancy Services Management',type:'admin'},

      // Additional permissions from all services
      {name:'Accept_VIP_Request',group:'VIP Request Management',type:'specialist'},
      
      {name:'create-specialist-available-time',group:'Specialist Schedule Management',type:'admin'},
      {name:'view-specialist-available-time',group:'Specialist Schedule Management',type:'admin'},
      {name:'update-specialist-available-time',group:'Specialist Schedule Management',type:'admin'},
      {name:'delete-specialist-available-time',group:'Specialist Schedule Management',type:'admin'},

      {name:'create-request-form',group:'Request Form Management',type:'admin'},
      {name:'view-request-form',group:'Request Form Management',type:'admin'},
      {name:'update-request-form',group:'Request Form Management',type:'admin'},
      {name:'delete-request-form',group:'Request Form Management',type:'admin'},

      {name:'create-request-form-confirmation-question',group:'Request Form Confirmation Question Management',type:'admin'},
      {name:'view-request-form-confirmation-question',group:'Request Form Confirmation Question Management',type:'admin'},
      {name:'update-request-form-confirmation-question',group:'Request Form Confirmation Question Management',type:'admin'},
      {name:'delete-request-form-confirmation-question',group:'Request Form Confirmation Question Management',type:'admin'},

      {name:'create-patient',group:'Patient Management',type:'staff'},
      {name:'view-patient',group:'Patient Management',type:'staff'},
      {name:'update-patient',group:'Patient Management',type:'staff'},
      {name:'delete-patient',group:'Patient Management',type:'admin'},

      {name:'create-investigation',group:'Investigation Management',type:'admin'},
      {name:'view-investigation',group:'Investigation Management',type:'admin'},
      {name:'update-investigation',group:'Investigation Management',type:'admin'},
      {name:'delete-investigation',group:'Investigation Management',type:'admin'},

      {name:'create-healthcare-branch',group:'Healthcare Branch Management',type:'admin'},
      {name:'view-healthcare-branch',group:'Healthcare Branch Management',type:'admin'},
      {name:'update-healthcare-branch',group:'Healthcare Branch Management',type:'admin'},
      {name:'delete-healthcare-branch',group:'Healthcare Branch Management',type:'admin'},

      {name:'view-consultancy-request',group:'Consultancy Request Management',type:'admin'}, 
      {name:'create-consultancy-request',group:'Consultancy Request Management',type:'admin'}, 
      {name:'delete-consultancy-request',group:'Consultancy Request Management',type:'admin'},
      {name:'create-section-form-data-consultancy-request',group:'Consultancy Request Management',type:'staff'},
      {name:'consult_patient',group:'Consultancy Request Management',type:'specialist'},

      {name:'create-consultancy-request-section',group:'Consultancy Request Section Management',type:'admin'},
      {name:'view-consultancy-request-section',group:'Consultancy Request Section Management',type:'admin'},
      {name:'update-consultancy-request-section',group:'Consultancy Request Section Management',type:'admin'},
      {name:'delete-consultancy-request-section',group:'Consultancy Request Section Management',type:'admin'},
      {name:'create-consultancy-service-section-form',group:'Consultancy Request Section Management',type:'admin'},
      {name:'view-consultancy-service-section-form',group:'Consultancy Request Section Management',type:'admin'},
      {name:'update-consultancy-service-section-form',group:'Consultancy Request Section Management',type:'admin'},
      {name:'delete-consultancy-service-section-form',group:'Consultancy Request Section Management',type:'admin'},
      
 
    ];
    
    for (const p of permissions) {
      const permission = await prisma.permission.findFirst({
        where: { name: p.name },
      });

      if (!permission) {
        await prisma.permission.create({
          data: {
            name: p.name,
            category: p.group,
          },
        });
      }
      else 
      {
        await prisma.permission.updateMany({
          where:{
            id:permission.id
          },
          data: {
            category: p.group,
          },
        });
      }
    }

    const adminRole = await prisma.role.upsert({
      where: { name: 'ADMIN' },
      update: {},
      create: { name: 'ADMIN' },
    });

    for (const p of permissions) {

      const permission = await prisma.permission.findUnique({ where: { name: p.name } });

      if (!permission) {
        throw new Error(`Permission "${p}" not found`);
      }

      await prisma.roleHasPermission.upsert({
        where: { roleId_permissionId: { roleId: adminRole.id, permissionId: permission.id } },
        update: {},
        create: { roleId: adminRole.id, permissionId: permission.id },
      });

    }

    let admin=await prisma.user.findFirst({
          where:{
            email:'admin@gmail.com'
          }
        });

        if (!admin) {
          admin =await prisma.user.create({
            data: {
              phoneNumber:"0911111111",
              fullName: "admin",
              email: "admin@gmail.com",
              gender:"Male",
              password: await bcrypt.hash("12345678", 10), // set default password
              roleId: adminRole.id,  // if you have admin role created already
            },
          });

      }


    await seedRegions(prisma, admin.id);
    await seedBranches(prisma, admin.id);
    await seedUsers(prisma, admin.id);
    await seedConsultancyServices(prisma, admin.id);
    await seedAssignSpecialists(prisma);
    await seedRequestFormConfirmationQuestions(prisma, admin.id);
    await seedRequestForms(prisma, admin.id);
    await seedConsultancyRequestSections(prisma, admin.id);
    await seedConsultancyServiceSectionForms(prisma, admin.id);
    await seedInvestigations(prisma, admin.id);
    await seedPatients(prisma);
    await seedConsultancyRequests(prisma, admin.id);
    
    // Assign roles to seeded users
    const specialistRoleAssigned = await prisma.role.findUnique({ where: { name: 'SPECIALIST' } });
    const staffRoleAssigned = await prisma.role.findUnique({ where: { name: 'STAFF' } });
    
    if (specialistRoleAssigned) {
      const updated = await prisma.user.updateMany({
        where: {
          consultancyServiceId: { not: null },
          roleId: null
        },
        data: { roleId: specialistRoleAssigned.id }
      });
      console.log(`Assigned SPECIALIST role to ${updated.count} users`);
    }
    
    if (staffRoleAssigned) {
      const updated = await prisma.user.updateMany({
        where: {
          consultancyServiceId: null,
          branchId: { not: null },
          roleId: null
        },
        data: { roleId: staffRoleAssigned.id }
      });
      console.log(`Assigned STAFF role to ${updated.count} users`);
    }



  
    console.log('✅ Data seeding completed!');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
