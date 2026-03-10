import { Controller, Get, Param, NotFoundException, Res } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';

@ApiTags('Public')
@Controller('public')
export class PublicPrescriptionController {
  constructor(private prisma: PrismaService) {}

  @Get('prescription/validate/:prescriptionBarCode')
  @ApiOperation({ summary: 'Validate prescription and render slip as HTML' })
  @ApiParam({
    name: 'prescriptionBarCode',
    type: String,
    description: 'The prescription barcode to validate',
    example: 'RX-123456789',
  })
  async validatePrescription(
    @Param('prescriptionBarCode') prescriptionBarCode: string,
    @Res() res: Response,
  ) {
    // Find the consultancy request by prescription barcode
    const request = await this.prisma.consultancyRequests.findFirst({
      where: { prescriptionBarCode },
      include: {
        patient: true,
        consultancyService: {
          select: {
            id: true,
            name: true,
          },
        },
        specialistAssignedTo: {
          select: {
            id: true,
            fullName: true,
          },
        },
        consultancyRequestInvestigations: {
          include: {
            investigation: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!request) {
      throw new NotFoundException('Prescription not found');
    }

    // Get the last investigation request date
    const lastInvestigationDate = request.consultancyRequestInvestigations.length > 0
      ? request.consultancyRequestInvestigations[0].createdAt
      : null;

    // Build the HTML response
    const html = this.renderPrescriptionSlip(request, lastInvestigationDate);

    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  }

  @Get('lab/validate/:labBarCode')
  @ApiOperation({ summary: 'Validate lab barcode and render slip as HTML' })
  @ApiParam({
    name: 'labBarCode',
    type: String,
    description: 'The lab barcode to validate',
    example: 'LAB-123456789',
  })
  async validateLabBarcode(
    @Param('labBarCode') labBarCode: string,
    @Res() res: Response,
  ) {
    // Find the consultancy request by lab barcode
    const request = await this.prisma.consultancyRequests.findFirst({
      where: { labBarCode },
      include: {
        patient: true,
        consultancyService: {
          select: {
            id: true,
            name: true,
          },
        },
        specialistAssignedTo: {
          select: {
            id: true,
            fullName: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            fullName: true,
          },
        },
        consultancyRequestInvestigations: {
          include: {
            investigation: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!request) {
      throw new NotFoundException('Lab barcode not found');
    }

    // Build the HTML response
    const html = this.renderLabSlip(request);

    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  }

  private renderLabSlip(request: any): string {
    const patientName = `${request.patient.firstName} ${request.patient.middleName || ''} ${request.patient.lastName}`.trim();
    const patientDob = new Date(request.patient.dob).toLocaleDateString();
    const patientGender = request.patient.gender;
    const patientPhone = request.patient.phoneNumber;

    const createdAt = new Date(request.createdAt).toLocaleDateString();

    // Build investigations list HTML
    const investigationsHtml = request.consultancyRequestInvestigations
      .map((inv: any) => `
        <tr>
          <td>${inv.investigation.name}</td>
          <td>${inv.requestDescription || 'No description'}</td>
          <td>${inv.resultDescription ? 'Completed' : 'Pending'}</td>
          <td>${inv.resultDescription || '-'}</td>
        </tr>
      `)
      .join('');

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Lab Investigation Slip - ${request.labBarCode}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .lab-slip {
            background-color: white;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        .header {
            background-color: #27ae60;
            color: white;
            padding: 20px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
        }
        .barcode {
            background-color: #ecf0f1;
            padding: 10px;
            text-align: center;
            font-family: 'Courier New', monospace;
            font-weight: bold;
            font-size: 18px;
            letter-spacing: 2px;
        }
        .content {
            padding: 20px;
        }
        .section {
            margin-bottom: 20px;
        }
        .section h2 {
            color: #2c3e50;
            font-size: 18px;
            border-bottom: 2px solid #27ae60;
            padding-bottom: 8px;
            margin-bottom: 12px;
        }
        .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
        }
        .info-item {
            padding: 8px;
            background-color: #f8f9fa;
            border-radius: 4px;
        }
        .info-label {
            font-weight: bold;
            color: #7f8c8d;
            font-size: 12px;
            text-transform: uppercase;
        }
        .info-value {
            color: #2c3e50;
            font-size: 14px;
            margin-top: 4px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ecf0f1;
        }
        th {
            background-color: #27ae60;
            color: white;
            font-weight: bold;
        }
        tr:hover {
            background-color: #f8f9fa;
        }
        .status-completed {
            color: #27ae60;
            font-weight: bold;
        }
        .status-pending {
            color: #e74c3c;
            font-weight: bold;
        }
        .footer {
            background-color: #ecf0f1;
            padding: 15px;
            text-align: center;
            font-size: 12px;
            color: #7f8c8d;
        }
        .validation-badge {
            display: inline-block;
            background-color: #27ae60;
            color: white;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 12px;
            margin-top: 10px;
        }
    </style>
</head>
<body>
    <div class="lab-slip">
        <div class="header">
            <h1>🔬 Tele-Health Lab Investigation Slip</h1>
            <div class="validation-badge">✓ Validated</div>
        </div>
        
        <div class="barcode">
            ${request.labBarCode}
        </div>

        <div class="content">
            <div class="section">
                <h2>👤 Patient Information</h2>
                <div class="info-grid">
                    <div class="info-item">
                        <div class="info-label">Full Name</div>
                        <div class="info-value">${patientName}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Date of Birth</div>
                        <div class="info-value">${patientDob}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Gender</div>
                        <div class="info-value">${patientGender}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Phone Number</div>
                        <div class="info-value">${patientPhone}</div>
                    </div>
                </div>
            </div>

            <div class="section">
                <h2>📋 Investigation Details</h2>
                <div class="info-grid">
                    <div class="info-item">
                        <div class="info-label">Service Type</div>
                        <div class="info-value">${request.consultancyService.name}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Request Date</div>
                        <div class="info-value">${createdAt}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Requested By</div>
                        <div class="info-value">${request.createdBy?.fullName || 'N/A'}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Specialist</div>
                        <div class="info-value">${request.specialistAssignedTo?.fullName || 'Not Assigned'}</div>
                    </div>
                </div>
            </div>

            <div class="section">
                <h2>🧪 Investigations</h2>
                ${investigationsHtml ? `
                <table>
                    <thead>
                        <tr>
                            <th>Investigation Name</th>
                            <th>Description</th>
                            <th>Status</th>
                            <th>Result</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${investigationsHtml}
                    </tbody>
                </table>
                ` : '<p>No investigations requested</p>'}
            </div>
        </div>

        <div class="footer">
            <p>This is a computer-generated lab slip. Validated on ${new Date().toLocaleString()}</p>
            <p>Tele-Health System - Your Health, Our Priority</p>
        </div>
    </div>
</body>
</html>
    `.trim();
  }

  private renderPrescriptionSlip(request: any, lastInvestigationDate: Date | null): string {
    const patientName = `${request.patient.firstName} ${request.patient.middleName || ''} ${request.patient.lastName}`.trim();
    const patientDob = new Date(request.patient.dob).toLocaleDateString();
    const patientGender = request.patient.gender;
    const patientPhone = request.patient.phoneNumber;

    const createdAt = new Date(request.createdAt).toLocaleDateString();
    const lastInvestigationDateStr = lastInvestigationDate 
      ? new Date(lastInvestigationDate).toLocaleDateString() 
      : 'N/A';

    // Build prescription drugs HTML if any
    const prescriptionDrugsHtml = request.prescriptionDrug && request.prescriptionDrug.length > 0
      ? request.prescriptionDrug.map((drug: string) => `<li>${drug}</li>`).join('')
      : '<li>No prescription drugs</li>';

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Prescription Slip - ${request.prescriptionBarCode}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .prescription-slip {
            background-color: white;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        .header {
            background-color: #2c3e50;
            color: white;
            padding: 20px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
        }
        .barcode {
            background-color: #ecf0f1;
            padding: 10px;
            text-align: center;
            font-family: 'Courier New', monospace;
            font-weight: bold;
            font-size: 18px;
            letter-spacing: 2px;
        }
        .content {
            padding: 20px;
        }
        .section {
            margin-bottom: 20px;
        }
        .section h2 {
            color: #2c3e50;
            font-size: 18px;
            border-bottom: 2px solid #3498db;
            padding-bottom: 8px;
            margin-bottom: 12px;
        }
        .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
        }
        .info-item {
            padding: 8px;
            background-color: #f8f9fa;
            border-radius: 4px;
        }
        .info-label {
            font-weight: bold;
            color: #7f8c8d;
            font-size: 12px;
            text-transform: uppercase;
        }
        .info-value {
            color: #2c3e50;
            font-size: 14px;
            margin-top: 4px;
        }
        ul {
            list-style-type: none;
            padding: 0;
        }
        li {
            padding: 8px 12px;
            background-color: #f8f9fa;
            margin-bottom: 6px;
            border-radius: 4px;
            border-left: 3px solid #3498db;
        }
        .footer {
            background-color: #ecf0f1;
            padding: 15px;
            text-align: center;
            font-size: 12px;
            color: #7f8c8d;
        }
        .validation-badge {
            display: inline-block;
            background-color: #27ae60;
            color: white;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 12px;
            margin-top: 10px;
        }
    </style>
</head>
<body>
    <div class="prescription-slip">
        <div class="header">
            <h1>🏥 Tele-Health Prescription Slip</h1>
            <div class="validation-badge">✓ Validated</div>
        </div>
        
        <div class="barcode">
            ${request.prescriptionBarCode}
        </div>

        <div class="content">
            <div class="section">
                <h2>👤 Patient Information</h2>
                <div class="info-grid">
                    <div class="info-item">
                        <div class="info-label">Full Name</div>
                        <div class="info-value">${patientName}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Date of Birth</div>
                        <div class="info-value">${patientDob}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Gender</div>
                        <div class="info-value">${patientGender}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Phone Number</div>
                        <div class="info-value">${patientPhone}</div>
                    </div>
                </div>
            </div>

            <div class="section">
                <h2>📋 Consultation Details</h2>
                <div class="info-grid">
                    <div class="info-item">
                        <div class="info-label">Service Type</div>
                        <div class="info-value">${request.consultancyService.name}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Consultation Date</div>
                        <div class="info-value">${createdAt}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Specialist</div>
                        <div class="info-value">${request.specialistAssignedTo?.fullName || 'Not Assigned'}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Last Investigation Date</div>
                        <div class="info-value">${lastInvestigationDateStr}</div>
                    </div>
                </div>
            </div>

            ${request.prescriptionDiagnosis ? `
            <div class="section">
                <h2>🔍 Diagnosis</h2>
                <p>${request.prescriptionDiagnosis}</p>
            </div>
            ` : ''}

            ${request.prescriptionRecommendation ? `
            <div class="section">
                <h2>💊 Recommendations</h2>
                <p>${request.prescriptionRecommendation}</p>
            </div>
            ` : ''}

            <div class="section">
                <h2>💉 Prescription Drugs</h2>
                <ul>
                    ${prescriptionDrugsHtml}
                </ul>
            </div>

            ${request.prescriptionRefrerral ? `
            <div class="section">
                <h2>📨 Referral</h2>
                <p>${request.prescriptionRefrerral}</p>
            </div>
            ` : ''}
        </div>

        <div class="footer">
            <p>This is a computer-generated prescription slip. Validated on ${new Date().toLocaleString()}</p>
            <p>Tele-Health System - Your Health, Our Priority</p>
        </div>
    </div>
</body>
</html>
    `.trim();
  }
}
