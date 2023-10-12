import { createTheme } from '@mantine/core';

export const theme = createTheme({
  /** Put your mantine theme override here */
  fontFamily: 'SF Pro',
  components: {
    // Mantine Accordion styles override
    Accordion: {
      defaultProps: {
        chevronPosition: 'left',
        variant: 'filled',
      },
    },
  },
});
