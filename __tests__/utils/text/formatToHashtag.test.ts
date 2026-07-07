import { formatToHashtag } from '@/utils/text/formatToHashtag';


describe('tagBrackets', () => {
  test('удалить скобки но оставить содержимое', () => {
    expect(formatToHashtag('Test Tag (brackets)')).toBe('#test_tag_brackets');
  })
})