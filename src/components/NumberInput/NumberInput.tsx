import { ActionIcon, Input, InputProps } from '@mantine/core';
import { clamp } from '@mantine/hooks';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { useCallback, useRef } from 'react';
import { useLatest } from 'react-use';

import classes from './NumberInput.module.css';

type NumberInputProps = {
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  max?: number;
  min?: number;
  precision?: number;
  readOnly?: boolean;
  step?: number;
  placeholder?: string;
  disabled?: boolean;
} & Omit<InputProps, 'onChange'>;

const NumberInput = (props: NumberInputProps) => {
  const { value, onChange, step = 1, disabled, readOnly, min, max, precision = 2 } = props;

  const inputRef = useRef<HTMLInputElement>(null);

  // Maintain our own internal scrub value during the scrub to prevent jitter.
  const scrubValue = useRef(0);

  const latestValue = useLatest(value);

  const placeHolderValue = isFinite(Number(props.placeholder))
    ? Number(props.placeholder)
    : undefined;

  const updateValue = useCallback(
    (newValue: undefined | number) => {
      if (disabled === true || readOnly === true) {
        return;
      }

      const clampedValue =
        newValue == undefined
          ? undefined
          : clamp(newValue, min ?? Number.NEGATIVE_INFINITY, max ?? Number.POSITIVE_INFINITY);
      onChange(clampedValue != undefined ? Number(clampedValue.toFixed(precision)) : clampedValue);
    },
    [disabled, readOnly, min, max, onChange, precision]
  );

  const onPointerDown = useCallback(
    (event: React.PointerEvent) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      const scrubStart = latestValue.current ?? placeHolderValue ?? 0;
      scrubValue.current = isFinite(scrubStart) ? scrubStart : 0;
    },
    [latestValue, placeHolderValue]
  );

  const onPointerUp = useCallback((event: React.PointerEvent) => {
    event.currentTarget.releasePointerCapture(event.pointerId);
  }, []);

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLInputElement>) => {
      if (event.buttons === 1) {
        event.preventDefault();
        event.currentTarget.blur();
        const scale = event.shiftKey ? 10 : 1;
        const delta =
          Math.sign(event.movementX) *
          Math.pow(Math.abs(event.movementX), 1.5) *
          0.1 *
          step *
          scale;
        scrubValue.current += delta;
        updateValue(scrubValue.current);
      }
    },
    [step, updateValue]
  );

  const displayValue =
    inputRef.current === document.activeElement ? value : value?.toFixed(precision);

  return (
    <>
      <Input
        classNames={{
          wrapper: classes.wrapper,
          input: classes.input,
          section: classes.section,
        }}
        size="xs"
        ref={inputRef}
        type="number"
        step={step}
        min={min}
        readOnly={readOnly}
        pointer={false}
        disabled={disabled}
        max={max}
        value={displayValue ?? ''}
        variant="filled"
        onChange={(event) =>
          updateValue(event.target.value.length > 0 ? Number(event.target.value) : undefined)
        }
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerMove={onPointerMove}
        leftSection={
          <ActionIcon
            color="gray.8"
            onClick={(event) =>
              updateValue((value ?? placeHolderValue ?? 0) - (event.shiftKey ? step * 10 : step))
            }
          >
            <CaretLeft />
          </ActionIcon>
        }
        rightSection={
          <ActionIcon
            color="gray.8"
            onClick={(event) =>
              updateValue((value ?? placeHolderValue ?? 0) + (event.shiftKey ? step * 10 : step))
            }
          >
            <CaretRight />
          </ActionIcon>
        }
      ></Input>
    </>
  );
};

export default NumberInput;
