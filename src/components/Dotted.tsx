// "cargo · resto": no celular o resto desce inteiro, sem ponto solto na ponta da linha.
export function Dotted({ text }: { text: string }) {
  const [head, ...rest] = text.split(' · ')
  if (!rest.length) return head
  return (
    <>
      {head}
      <span className="max-sm:hidden">{'\u00a0· '}</span>
      <span className="max-sm:block">{rest.join(' · ')}</span>
    </>
  )
}
