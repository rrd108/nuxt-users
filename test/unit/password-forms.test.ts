import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parse } from '@vue/compiler-sfc'
import { NodeTypes } from '@vue/compiler-core'
import type { ElementNode, TemplateChildNode } from '@vue/compiler-core'

const componentsDir = fileURLToPath(new URL('../../src/runtime/components/', import.meta.url))

const elementsIn = (nodes: TemplateChildNode[]): ElementNode[] =>
  nodes.flatMap(node => node.type === NodeTypes.ELEMENT ? [node, ...elementsIn(node.children)] : [])

const staticAttribute = (element: ElementNode, name: string): string | undefined => {
  const attribute = element.props.find(prop => prop.type === NodeTypes.ATTRIBUTE && prop.name === name)
  return attribute?.type === NodeTypes.ATTRIBUTE ? attribute.value?.content : undefined
}

const isPasswordInput = (element: ElementNode) =>
  element.tag === 'NUsersPasswordInput' || (element.tag === 'input' && staticAttribute(element, 'type') === 'password')

const passwordForms = readdirSync(componentsDir)
  .filter(file => file.endsWith('.vue'))
  .flatMap((file) => {
    const { descriptor } = parse(readFileSync(`${componentsDir}${file}`, 'utf8'))
    return elementsIn(descriptor.template?.ast?.children ?? [])
      .filter(element => element.tag === 'form' && elementsIn(element.children).some(isPasswordInput))
      .map(form => ({ file, method: staticAttribute(form, 'method') }))
  })

// Submitted before hydration, a form without a method is sent by the browser as GET, with the password in the URL
describe('Forms with a password field', () => {
  it('finds the forms', () => {
    expect(passwordForms.map(form => form.file)).toEqual(expect.arrayContaining([
      'NUsersLoginForm.vue',
      'NUsersRegisterForm.vue',
      'NUsersResetPasswordForm.vue',
      'NUsersUserForm.vue'
    ]))
  })

  it.each(passwordForms)('$file submits with POST', ({ method }) => {
    expect(method).toBe('post')
  })
})
