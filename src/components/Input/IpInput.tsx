import React, { useState, useEffect, useRef, KeyboardEvent } from 'react';
import { Input, Box } from '@mantine/core';
import classes from './IpInput.module.css';

interface IpInputProps {
  value?: string;
  onIpChange?: (value: string) => void;
  disabled?: boolean;
}

const IpInput: React.FC<IpInputProps> = ({ value = '0.0.0.0', onIpChange, disabled = false }) => {
  //   console.log('value', value);

  const initialIpAddress = value.split('.');

  useEffect(() => {
    const newIpAddress = value.split('.');
    setIpAddress(newIpAddress);
  }, [value]);

  const [ipAddress, setIpAddress] = useState<string[]>(initialIpAddress);

  const ip1Ref = useRef<HTMLInputElement>(null);
  const ip2Ref = useRef<HTMLInputElement>(null);
  const ip3Ref = useRef<HTMLInputElement>(null);
  const ip4Ref = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (e.target.value.includes('.')) {
      // 如果输入值包含小数点，则阻止更新状态
      return;
    }
    let newValue = parseInt(e.target.value, 10);

    if (isNaN(newValue)) {
      newValue = 0;
    }
    if (index === 3) {
      newValue = Math.max(2, Math.min(254, newValue));
    } else {
      newValue = Math.max(0, Math.min(255, newValue));
    }
    const newIpAddress = [...ipAddress];
    newIpAddress[index] = newValue.toString();
    setIpAddress(newIpAddress);

    if (newValue.toString().length === 3) {
      switch (index) {
        case 0:
          ip2Ref.current?.focus();
          break;
        case 1:
          ip3Ref.current?.focus();
          break;
        case 2:
          ip4Ref.current?.focus();
          break;
        default:
          break;
      }
    }

    const ip = newIpAddress.join('.');
    if (onIpChange) {
      onIpChange(ip);
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === ' ') {
      switch (index) {
        case 0:
          ip2Ref.current?.focus();
          break;
        case 1:
          ip3Ref.current?.focus();
          break;
        case 2:
          ip4Ref.current?.focus();
          break;
        default:
          break;
      }
    }
    if (e.key === 'Backspace' && parseInt(e.currentTarget.value) === 0) {
      switch (index) {
        case 1:
          ip1Ref.current?.focus();
          break;
        case 2:
          ip2Ref.current?.focus();
          break;
        case 3:
          ip3Ref.current?.focus();
          break;
        default:
          break;
      }
    }
  };

  return (
    <Box className={classes.box}>
      <Input
        ref={ip1Ref}
        id="ip1"
        size="xs"
        type="number"
        min={'0'}
        max={'255'}
        classNames={{ wrapper: classes.wrapper, input: classes.input }}
        autoComplete="off"
        value={ipAddress[0]}
        onChange={(e) => handleInputChange(e, 0)}
        onKeyDown={(e) => handleKeyPress(e, 0)}
      />
      <span>.</span>
      <Input
        ref={ip2Ref}
        size="xs"
        type="number"
        min={0}
        max={255}
        classNames={{ wrapper: classes.wrapper, input: classes.input }}
        autoComplete="off"
        value={ipAddress[1]}
        onChange={(e) => handleInputChange(e, 1)}
        onKeyDown={(e) => handleKeyPress(e, 1)}
      />
      <span>.</span>
      <Input
        ref={ip3Ref}
        size="xs"
        type="number"
        classNames={{ wrapper: classes.wrapper, input: classes.input }}
        autoComplete="off"
        value={ipAddress[2]}
        onChange={(e) => handleInputChange(e, 2)}
        onKeyDown={(e) => handleKeyPress(e, 2)}
      />
      <span>.</span>
      <Input
        ref={ip4Ref}
        size="xs"
        type="number"
        min={2}
        max={254}
        classNames={{ wrapper: classes.wrapper, input: classes.input }}
        autoComplete="off"
        value={ipAddress[3]}
        onChange={(e) => handleInputChange(e, 3)}
        onKeyDown={(e) => handleKeyPress(e, 3)}
      />
    </Box>
  );
};

export default IpInput;
