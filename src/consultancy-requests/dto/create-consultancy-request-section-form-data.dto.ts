import { IsObject, IsNotEmptyObject, IsString, IsNumber, IsBoolean, IsArray, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Union type for form field values based on field type
 * - Text, TextArea, Number, Select, Radio: string or number
 * - CheckBox: boolean or string
 * - MultiSelect: array of strings
 * - File: string (file storage key)
 */
export type FormFieldValue =
  | string
  | number
  | boolean
  | string[]
  | Record<string, unknown>;

/**
 * Field type enumeration matching FormFieldTypes enum in Prisma schema
 */
export enum FieldType {
  TEXT = 'Text',
  TEXT_AREA = 'TextArea',
  NUMBER = 'Number',
  SELECT = 'Select',
  RADIO = 'Radio',
  CHECK_BOX = 'CheckBox',
  MULTI_SELECT = 'MultiSelect',
  FILE = 'File',
}

/**
 * DTO for text input field values
 */
export class TextFieldValueDto {
  @ApiProperty({
    description: 'Text field value',
    example: 'John Doe',
    type: String,
  })
  @IsString()
  value: string;
}

/**
 * DTO for text area field values
 */
export class TextAreaFieldValueDto {
  @ApiProperty({
    description: 'Text area field value',
    example: 'This is a long description...',
    type: String,
  })
  @IsString()
  value: string;
}

/**
 * DTO for number field values
 */
export class NumberFieldValueDto {
  @ApiProperty({
    description: 'Number field value',
    example: 42,
    type: Number,
  })
  @IsNumber()
  value: number;
}

/**
 * DTO for select field values (single selection)
 */
export class SelectFieldValueDto {
  @ApiProperty({
    description: 'Selected option value',
    example: 'Option 1',
    type: String,
  })
  @IsString()
  value: string;
}

/**
 * DTO for radio field values (single selection)
 */
export class RadioFieldValueDto {
  @ApiProperty({
    description: 'Selected radio option value',
    example: 'Yes',
    type: String,
  })
  @IsString()
  value: string;
}

/**
 * DTO for checkbox field values
 */
export class CheckBoxFieldValueDto {
  @ApiProperty({
    description: 'Checkbox field value (boolean or string)',
    example: true,
    oneOf: [{ type: 'boolean' }, { type: 'string' }],
  })
  @IsBoolean()
  value: boolean;
}

/**
 * DTO for multi-select field values (multiple selections)
 */
export class MultiSelectFieldValueDto {
  @ApiProperty({
    description: 'Array of selected option values',
    example: ['Option 1', 'Option 2'],
    type: [String],
    isArray: true,
  })
  @IsArray()
  @IsString({ each: true })
  value: string[];
}

/**
 * DTO for file field values
 * File can be sent as base64 encoded string or via multipart/form-data
 */
export class FileFieldValueDto {
  @ApiProperty({
    description: 'File content as base64 encoded string',
    example: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    type: String,
  })
  @IsString()
  value: string;
}

/**
 * Swagger documentation for form data entry
 * Maps form ID to field value based on field type
 */
export class FormDataEntryDto {
  @ApiProperty({
    description: 'Form field ID (from request form)',
    example: '1',
    type: String,
  })
  @IsString()
  formId: string;

  @ApiProperty({
    description: 'Field type from system configuration',
    enum: FieldType,
    example: 'Text',
  })
  @IsString()
  fieldType: string;

  @ApiProperty({
    description: 'Field value based on field type',
    oneOf: [
      { description: 'Text, TextArea, Select, Radio', type: 'string' },
      { description: 'Number', type: 'number' },
      { description: 'CheckBox', type: 'boolean' },
      { description: 'MultiSelect', type: 'array', items: { type: 'string' } },
      { description: 'File', type: 'string' },
    ],
    examples: {
      text: {
        summary: 'Text field example',
        value: 'John Doe',
      },
      textArea: {
        summary: 'TextArea field example',
        value: 'This is a long description...',
      },
      number: {
        summary: 'Number field example',
        value: 42,
      },
      select: {
        summary: 'Select field example',
        value: 'Option 1',
      },
      radio: {
        summary: 'Radio field example',
        value: 'Yes',
      },
      checkBox: {
        summary: 'CheckBox field example',
        value: true,
      },
      multiSelect: {
        summary: 'MultiSelect field example',
        value: ['Option 1', 'Option 2'],
      },
      file: {
        summary: 'File field example',
        value: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      },
    },
  })
  value: FormFieldValue;
}

/**
 * Main DTO for creating consultancy request section form data
 *
 * Supports all field types from system configuration:
 * - Text: Single line text input
 * - TextArea: Multi-line text input
 * - Number: Numeric input
 * - Select: Dropdown single selection
 * - Radio: Radio button single selection
 * - CheckBox: Checkbox boolean or single selection
 * - MultiSelect: Multi-select array of selections
 * - File: Base64 encoded string (e.g., data:application/pdf;base64,...) - will be uploaded to OBS storage
 *
 * Form data structure: { [formId: string]: FormFieldValue }
 * The key is the form ID (from request forms in system configuration)
 * The value type depends on the field type defined in system configuration
 * 
 * @example
 * // Form data with all field types:
 * {
 *   "formData": {
 *     "1": "John Doe",                          // Text field
 *     "2": "This is a description",            // TextArea field
 *     "3": 25,                                  // Number field
 *     "4": "Option 1",                         // Select field
 *     "5": "Yes",                              // Radio field
 *     "6": true,                                // CheckBox field
 *     "7": ["Option 1", "Option 2"],          // MultiSelect field
 *     "8": "data:application/pdf;base64,JVBERi0xLjQKJeLjz9MKMyAwIG9iago8PC9UeXBlL1BhZ2UvUGFyZW50IDIgMCBSL1Jlc291cmNlczw8L0ZvbnQ8PC9GMSAxIDAgUj4+Pj4vTWVkaWFCb3hbMCAwIDYxMiA3OTJdL0NvbnRlbnRzIDQgMCBSPj4KZW5kb2JqCjQgMCBvYmoKPDwvTGVuZ3RoIDQ0Pj4Kc3RyZWFtCkJUCi9GMSAxOCBUZgo1MCA3MDAgVGQKKFRoYW5rcyBmb3IgdmlzaXRpbmcgdGhlIHByZXNjcmlwdGlvbikKVGUKRVC,"       // File field (base64 encoded with data URL)
 *   }
 * }
 */
export class CreateConsultancyRequestSectionFormDataDto {
  @ApiProperty({
    description:
      'Form data object with form IDs as keys and field values as values. ' +
      'Value type depends on field type from system configuration:\n' +
      '- Text, TextArea, Select, Radio: string\n' +
      '- Number: number\n' +
      '- CheckBox: boolean\n' +
      '- MultiSelect: string[]\n' +
      '- File: base64 encoded string (e.g., data:application/pdf;base64,...) or multipart/form-data',
    example: {
      '1': 'John Doe',
      '2': 'This is a description',
      '3': 25,
      '4': 'Option 1',
      '5': 'Yes',
      '6': true,
      '7': ['Option 1', 'Option 2'],
      '8': 'data:application/pdf;base64,JVBERi0xLjQKJeLjz9MKMyAwIG9iago8PC9UeXBlL1BhZ2UvUGFyZW50IDIgMCBSL1Jlc291cmNlczw8L0ZvbnQ8PC9GMSAxIDAgUj4+Pj4vTWVkaWFCb3hbMCAwIDYxMiA3OTJdL0NvbnRlbnRzIDQgMCBSPj4KZW5kb2JqCjQgMCBvYmoKPDwvTGVuZ3RoIDQ0Pj4Kc3RyZWFtCkJUCi9GMSAxOCBUZgo1MCA3MDAgVGQKKFRoYW5rcyBmb3IgdmlzaXRpbmcgdGhlIHByZXNjcmlwdGlvbikKVGUKRVC,',
    },
    type: 'object',
    additionalProperties: {
      oneOf: [
        { type: 'string' },
        { type: 'number' },
        { type: 'boolean' },
        { type: 'array', items: { type: 'string' } },
      ],
    },
  })
  @IsNotEmptyObject()
  @IsObject()
  formData: Record<string, FormFieldValue>;
}

/**
 * Alternative DTO with explicit field definitions for better Swagger documentation
 * This provides more detailed type information for each field type
 */
export class ExplicitFormDataDto {
  @ApiPropertyOptional({
    description: 'Text field value',
    example: 'John Doe',
  })
  @IsOptional()
  @IsString()
  text?: string;

  @ApiPropertyOptional({
    description: 'TextArea field value',
    example: 'This is a long description...',
  })
  @IsOptional()
  @IsString()
  textArea?: string;

  @ApiPropertyOptional({
    description: 'Number field value',
    example: 42,
  })
  @IsOptional()
  @IsNumber()
  number?: number;

  @ApiPropertyOptional({
    description: 'Select field value (single)',
    example: 'Option 1',
  })
  @IsOptional()
  @IsString()
  select?: string;

  @ApiPropertyOptional({
    description: 'Radio field value (single)',
    example: 'Yes',
  })
  @IsOptional()
  @IsString()
  radio?: string;

  @ApiPropertyOptional({
    description: 'CheckBox field value',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  checkBox?: boolean;

  @ApiPropertyOptional({
    description: 'MultiSelect field values (array)',
    example: ['Option 1', 'Option 2'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  multiSelect?: string[];

  @ApiPropertyOptional({
    description: 'File field value (base64 encoded string or multipart file)',
    example: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  })
  @IsOptional()
  @IsString()
  file?: string;
}
