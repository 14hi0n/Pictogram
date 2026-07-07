import { formatToHashtag } from '@/utils/tags/formatToHashtag';


describe('formatToHashtag', () => {
  test('удалить скобки но оставить содержимое', () => {
    expect(formatToHashtag('Test Tag (brackets)')).toBe('#test_tag_brackets');
  })
})