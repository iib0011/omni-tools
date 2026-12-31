export type SplitOperatorType = 'symbol' | 'regex';

export function reverseList(
  splitOperatorType: SplitOperatorType,
  splitSeparator: string,
  joinSeparator: string = '\n',
  input: string
): string {
  // the option fields are single-line, so a line break is typed (and defaulted) as \n
  splitSeparator = splitSeparator.replace(/\\n/g, '\n');
  joinSeparator = joinSeparator.replace(/\\n/g, '\n');

  let array: string[] = [];
  switch (splitOperatorType) {
    case 'symbol':
      array = input.split(splitSeparator);
      break;
    case 'regex':
      array = input
        .split(new RegExp(splitSeparator))
        .filter((item) => item !== '');
      break;
  }

  const reversedList = array.reverse();
  return reversedList.join(joinSeparator);
}
