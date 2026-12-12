import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Tabs, Form, Input, Button, Alert, App } from 'antd'
import { Package, Heart, Truck, BadgePercent } from 'lucide-react'
import { login, signup, verifyLoginCode, resendLoginCode, verifySignupCode, resendSignupCode } from '../api'

// The code step works the same for login and sign-up; only the calls and texts differ
const CODE_STEP = {
  login: { verify: verifyLoginCode, resend: resendLoginCode, button: 'Verify and login', welcome: 'Welcome back!', back: 'Use another account' },
  signup: { verify: verifySignupCode, resend: resendSignupCode, button: 'Verify and create account', welcome: 'Account created. Welcome!', back: 'Change details' },
}
import { useShop } from '../store/shopContext'

const perks = [
  { icon: Package, text: 'Track all your orders in one place' },
  { icon: Heart, text: 'Save products to your wishlist' },
  { icon: Truck, text: 'Faster checkout with saved details' },
  { icon: BadgePercent, text: 'Member-only offers and coupons' },
]

export default function Login() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const [params] = useSearchParams()
  const { user, signIn } = useShop()
  const [tab, setTab] = useState(params.get('tab') === 'signup' ? 'signup' : 'login')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(null) // after the password or the sign-up form: { challenge, email, kind }
  const [signupValues, setSignupValues] = useState() // kept so "Change details" shows the form filled in
  const [codeForm] = Form.useForm()
  const from = params.get('from') || '/'

  if (user) return <Navigate to={from} replace />

  const done = (res, text, kind = 'login') => {
    setLoading(false)
    if (!res.ok) {
      setError(res.message)
      return
    }
    // Right password: now the code from the email is needed
    if (res.otpRequired) {
      setStep({ challenge: res.challenge, email: res.email, kind })
      message.success(res.message)
      return
    }
    signIn(res.user)
    message.success(text)
    navigate(from, { replace: true })
  }

  const resend = async () => {
    setError('')
    const res = await CODE_STEP[step.kind].resend(step.challenge)
    if (!res.ok) setError(res.message)
    else message.success(res.message)
  }

  const codeStep = step && (
    <Form
      form={codeForm}
      layout="vertical"
      requiredMark={false}
      onFinish={async (v) => {
        setLoading(true)
        setError('')
        done(await CODE_STEP[step.kind].verify(step.challenge, v.code), CODE_STEP[step.kind].welcome)
      }}
    >
      <p className="mb-4 text-sm">
        Enter the 6 digit code we sent to <b className="text-heading">{step.email}</b>. It is valid for 10 minutes. Check spam if you do not see it.
      </p>
      <Form.Item name="code" label="Verification code" rules={[{ required: true, pattern: /^[0-9]{6}$/, message: 'Enter the 6 digit code' }]}>
        <Input.OTP size="large" length={6} autoFocus />
      </Form.Item>
      <Button type="primary" size="large" htmlType="submit" block loading={loading}>{CODE_STEP[step.kind].button}</Button>
      <p className="mt-4 flex justify-between text-sm">
        <button type="button" onClick={() => { setStep(null); setError(''); codeForm.resetFields() }} className="cursor-pointer font-bold text-primary-dark">{CODE_STEP[step.kind].back}</button>
        <button type="button" onClick={resend} className="cursor-pointer font-bold text-primary-dark">Resend code</button>
      </p>
    </Form>
  )

  const loginForm = (step?.kind === 'login' && codeStep) || (
    <Form layout="vertical" requiredMark={false} onFinish={async (v) => { setLoading(true); setError(''); done(await login(v), 'Welcome back!') }}>
      <Form.Item name="id" label="Mobile number or email" rules={[{ required: true, message: 'Please enter your mobile number or email' }]}>
        <Input size="large" placeholder="10 digit mobile or email" autoComplete="username" />
      </Form.Item>
      <Form.Item name="password" label="Password" rules={[{ required: true, message: 'Please enter your password' }]}>
        <Input.Password size="large" placeholder="Your password" autoComplete="current-password" />
      </Form.Item>
      <p className="-mt-3 mb-4 text-right text-sm"><Link to="/forgot-password" className="font-bold text-primary-dark">Forgot password?</Link></p>
      <Button type="primary" size="large" htmlType="submit" block loading={loading}>Continue</Button>
      <p className="mt-2 text-center text-xs">For your safety we also send a one-time code to your email.</p>
      <p className="mt-3 text-center text-sm">
        New here? <button type="button" onClick={() => { setTab('signup'); setError('') }} className="cursor-pointer font-bold text-primary-dark">Create an account</button>
      </p>
    </Form>
  )

  const signupForm = (step?.kind === 'signup' && codeStep) || (
    <Form layout="vertical" requiredMark={false} initialValues={signupValues} onFinish={async (v) => { setSignupValues(v); setLoading(true); setError(''); done(await signup(v), 'Account created. Welcome!', 'signup') }}>
      <Form.Item name="name" label="Full name" rules={[{ required: true, message: 'Please enter your name' }]}>
        <Input size="large" placeholder="Your full name" autoComplete="name" />
      </Form.Item>
      <Form.Item name="mobile" label="Mobile number" rules={[{ required: true, message: 'Please enter your mobile number' }, { pattern: /^[6-9][0-9]{9}$/, message: 'Enter a valid 10 digit mobile number' }]}>
        <Input size="large" maxLength={10} inputMode="numeric" prefix={<span className="text-body">+91</span>} autoComplete="tel-national" />
      </Form.Item>
      <Form.Item name="email" label="Email" rules={[{ required: true, message: 'Please enter your email' }, { type: 'email', message: 'Enter a valid email' }]}>
        <Input size="large" placeholder="name@email.com" autoComplete="email" />
      </Form.Item>
      <Form.Item name="password" label="Password" rules={[{ required: true, min: 6, message: 'Use at least 6 characters' }]}>
        <Input.Password size="large" placeholder="Create a password" autoComplete="new-password" />
      </Form.Item>
      <Button type="primary" size="large" htmlType="submit" block loading={loading}>Create account</Button>
      <p className="mt-4 text-center text-sm">
        Already have an account? <button type="button" onClick={() => { setTab('login'); setError('') }} className="cursor-pointer font-bold text-primary-dark">Login</button>
      </p>
    </Form>
  )

  return (
    <section className="bg-cool py-10 md:py-14">
      <div className="container-x">
        <div className="mx-auto grid max-w-4xl overflow-hidden rounded-2xl border border-line bg-white md:grid-cols-2">
          <div className="hidden flex-col justify-between bg-gradient-to-br from-primary to-primary-dark p-8 text-white md:flex">
            <div>
              <h1 className="text-3xl font-extrabold !text-white">{tab === 'login' ? 'Welcome back' : 'Join us today'}</h1>
              <p className="mt-2 text-white/85">Login to manage orders, wishlist and faster checkout.</p>
            </div>
            <ul className="m-0 list-none space-y-4 p-0">
              {perks.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 font-semibold">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15"><Icon size={19} /></span>
                  {text}
                </li>
              ))}
            </ul>
            <p className="text-xs text-white/75">An account is needed to place orders. Signing up takes less than a minute.</p>
          </div>
          <div className="p-6 md:p-8">
            <Tabs
              activeKey={tab}
              onChange={(k) => { setTab(k); setError('') }}
              items={[
                { key: 'login', label: 'Login', children: loginForm },
                { key: 'signup', label: 'Sign up', children: signupForm },
              ]}
            />
            {error && <Alert type="error" showIcon title={error} className="!mt-4" />}
          </div>
        </div>
      </div>
    </section>
  )
}
