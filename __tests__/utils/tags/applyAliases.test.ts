import { resolveTagAlias } from '@/utils/tags/applyAliases'

describe('resolveTagAlias', () => {
  test('возвращает алиас если тег найден', () => {
    const aliases = [
      {
        alias: '#anime',
        tags: ['#higurashi', '#umineko']
      },
    ];
    
    expect(resolveTagAlias('#umineko', aliases)).toBe('#anime')
  })
})