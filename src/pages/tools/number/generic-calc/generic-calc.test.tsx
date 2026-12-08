import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key })
  };
});
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import makeTool from './index';
import voltageDropInWire from './data/voltageDropInWire';
import type { GenericCalcType } from './data/types';
import { CustomSnackBarContext } from 'contexts/CustomSnackBarContext';
import material_electrical_properties from '../../../../datatables/data/material_electrical_properties';

const theme = createTheme();

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <ThemeProvider theme={theme}>
      <CustomSnackBarContext.Provider value={{ showSnackBar: vi.fn() }}>
        {ui}
      </CustomSnackBarContext.Provider>
    </ThemeProvider>
  );
}

/**
 * Helper to locate the row container for a named variable in the Variables section.
 */
function getVariableRow(label: string): HTMLElement {
  const labelEl = screen.getByText(label);
  const row = labelEl
    .closest('.MuiBox-root')
    ?.parentElement?.closest('.MuiBox-root');
  if (!row) {
    throw new Error(`Could not find container row for variable "${label}"`);
  }
  return row as HTMLElement;
}

function getVariableNumberInput(label: string): HTMLInputElement {
  const row = getVariableRow(label);
  const input = row.querySelector('input[type="number"]');
  if (!input) {
    throw new Error(`Could not find numeric input for variable "${label}"`);
  }
  return input as HTMLInputElement;
}

function getVariableSolveForRadio(label: string): HTMLInputElement {
  const row = getVariableRow(label);
  const radio = row.querySelector('input[type="radio"]');
  if (!radio) {
    throw new Error(`Could not find Solve For radio for variable "${label}"`);
  }
  return radio as HTMLInputElement;
}

describe('GenericCalc preset-bound disabled state (#110)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('disables preset-bound fields and Solve For radios immediately on initial load in Voltage Drop calculator', async () => {
    const VoltageDropCalc = await makeTool(voltageDropInWire);
    renderWithProviders(<VoltageDropCalc title="Cable Voltage Drop" />);

    const presetInputs = screen.getAllByLabelText(
      'Preset'
    ) as HTMLInputElement[];
    expect(presetInputs[0].value).toBe('Copper');
    expect(presetInputs[1].value).toBe('24 AWG');

    // Preset-bound fields receive their initial preset values and are disabled on load
    const resistivityInput = getVariableNumberInput('Resistivity');
    expect(parseFloat(resistivityInput.value)).toBeCloseTo(16.8, 3);
    expect(resistivityInput).toBeDisabled();
    expect(getVariableSolveForRadio('Resistivity')).toBeDisabled();
    within(getVariableRow('Resistivity'))
      .getAllByRole('combobox')
      .forEach((select) =>
        expect(select).toHaveAttribute('aria-disabled', 'true')
      );

    const wireAreaInput = getVariableNumberInput('Wire Area');
    expect(parseFloat(wireAreaInput.value)).toBeCloseTo(0.205, 2);
    expect(wireAreaInput).toBeDisabled();
    expect(getVariableSolveForRadio('Wire Area')).toBeDisabled();
    within(getVariableRow('Wire Area'))
      .getAllByRole('combobox')
      .forEach((select) =>
        expect(select).toHaveAttribute('aria-disabled', 'true')
      );

    // Non-preset input variables remain editable
    const lengthInput = getVariableNumberInput('Length');
    expect(lengthInput).not.toBeDisabled();
    expect(getVariableSolveForRadio('Length')).not.toBeDisabled();

    const currentInput = getVariableNumberInput('Current');
    expect(currentInput).not.toBeDisabled();
    expect(getVariableSolveForRadio('Current')).not.toBeDisabled();

    // Output variable (Voltage Drop) is checked and disabled as Solve For target
    const voltageDropInput = getVariableNumberInput('Voltage Drop');
    expect(voltageDropInput).toBeDisabled();
    expect(getVariableSolveForRadio('Voltage Drop')).toBeChecked();

    // Calculation still runs accurately on initial load
    // R = 2 * p * L / (A / 1e6) = 2 * 1.68e-8 * 1 / (0.205078...e-6) ≈ 0.16384 V (at I = 1A)
    await waitFor(() => {
      const val = parseFloat(voltageDropInput.value);
      expect(val).toBeGreaterThan(0.15);
      expect(val).toBeLessThan(0.18);
    });
  });

  it('toggles disabled state when switching between presets and <custom> without affecting other presets', async () => {
    const VoltageDropCalc = await makeTool(voltageDropInWire);
    renderWithProviders(<VoltageDropCalc title="Cable Voltage Drop" />);

    const presetInputs = screen.getAllByLabelText(
      'Preset'
    ) as HTMLInputElement[];
    const materialPreset = presetInputs[0];

    expect(getVariableNumberInput('Resistivity')).toBeDisabled();
    expect(getVariableNumberInput('Wire Area')).toBeDisabled();

    // Switch Material preset to <custom>
    fireEvent.mouseDown(materialPreset);
    const customOption = await screen.findByRole('option', {
      name: '<custom>'
    });
    fireEvent.click(customOption);

    await waitFor(() => {
      expect(getVariableNumberInput('Resistivity')).not.toBeDisabled();
    });
    expect(getVariableSolveForRadio('Resistivity')).not.toBeDisabled();
    // Wire Area stays bound to Wire Gauge preset
    expect(getVariableNumberInput('Wire Area')).toBeDisabled();

    // Edit Resistivity manually while <custom> is active
    fireEvent.change(getVariableNumberInput('Resistivity'), {
      target: { value: '50' }
    });
    expect(parseFloat(getVariableNumberInput('Resistivity').value)).toBeCloseTo(
      50,
      5
    );

    // Switch Material preset to Aluminum -> updates value and disables Resistivity again
    fireEvent.mouseDown(materialPreset);
    const aluminumOption = await screen.findByRole('option', {
      name: 'Aluminum'
    });
    fireEvent.click(aluminumOption);

    await waitFor(() => {
      expect(getVariableNumberInput('Resistivity')).toBeDisabled();
    });
    expect(parseFloat(getVariableNumberInput('Resistivity').value)).toBeCloseTo(
      28.2,
      3
    );
    expect(getVariableSolveForRadio('Resistivity')).toBeDisabled();

    // Calculation reflects Aluminum resistivity (~0.275 V for 1m, 1A, 24 AWG)
    await waitFor(() => {
      const voltageDrop = parseFloat(
        getVariableNumberInput('Voltage Drop').value
      );
      expect(voltageDrop).toBeGreaterThan(0.26);
      expect(voltageDrop).toBeLessThan(0.29);
    });
  });

  it('keeps fields enabled at page load when preset default is <custom>', async () => {
    const customDefaultCalc: GenericCalcType = {
      icon: 'mdi:calculator',
      keywords: ['test'],
      path: 'test-custom-preset',
      formula: 'y = p * x',
      i18n: {
        name: 'number:voltageDropInWire.title',
        description: 'number:voltageDropInWire.description',
        shortDescription: 'number:voltageDropInWire.shortDescription'
      },
      presets: [
        {
          title: 'Material',
          source: material_electrical_properties,
          default: '<custom>',
          bind: { p: 'resistivity_20c' }
        }
      ],
      variables: [
        { name: 'p', title: 'Resistivity', unit: 'Ω/m', default: 1 },
        { name: 'x', title: 'Factor', unit: 'm', default: 2 },
        { name: 'y', title: 'Output', unit: 'Ω' }
      ]
    };

    const CustomCalc = await makeTool(customDefaultCalc);
    renderWithProviders(<CustomCalc title="Custom Preset Calc" />);

    expect(getVariableNumberInput('Resistivity')).not.toBeDisabled();
    expect(getVariableSolveForRadio('Resistivity')).not.toBeDisabled();
    expect(getVariableNumberInput('Factor')).not.toBeDisabled();
    expect(getVariableNumberInput('Output')).toBeDisabled();
  });

  it('also disables alternate variable inputs when bound by a default preset', async () => {
    const alternateCalc: GenericCalcType = {
      icon: 'mdi:calculator',
      keywords: ['test'],
      path: 'test-alt-preset',
      formula: 'y = p * x',
      i18n: {
        name: 'number:voltageDropInWire.title',
        description: 'number:voltageDropInWire.description',
        shortDescription: 'number:voltageDropInWire.shortDescription'
      },
      presets: [
        {
          title: 'Material',
          source: material_electrical_properties,
          default: 'Copper',
          bind: { p: 'resistivity_20c' }
        }
      ],
      variables: [
        {
          name: 'p',
          title: 'Resistivity',
          unit: 'Ω/m',
          default: 1,
          alternates: [
            { title: 'Double Resistivity', formula: 'x = 2 * v', unit: 'Ω/m' }
          ]
        },
        { name: 'x', title: 'Factor', unit: 'm', default: 2 },
        { name: 'y', title: 'Output', unit: 'Ω' }
      ]
    };

    const AltCalc = await makeTool(alternateCalc);
    renderWithProviders(<AltCalc title="Alternate Preset Calc" />);

    const resistivityRow = getVariableRow('Resistivity');
    const numericInputs = within(resistivityRow).getAllByRole(
      'spinbutton'
    ) as HTMLInputElement[];
    expect(numericInputs.length).toBe(2);
    numericInputs.forEach((input) => {
      expect(input).toBeDisabled();
    });
  });
});
