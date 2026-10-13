import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "@react-email/components"

/** Neutral transactional email. Products replace it with their own React Email templates per workflow. */
export function BasicEmail({ appName, title, body, actionUrl, actionLabel = "Open" }: { appName: string; title: string; body: string; actionUrl?: string; actionLabel?: string }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{title}</Preview>
      <Body style={{ backgroundColor: "#f8fafc", fontFamily: "Inter, system-ui, sans-serif", margin: 0, padding: "24px 0" }}>
        <Container style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, maxWidth: 560, padding: 32 }}>
          <Text style={{ color: "#64748b", fontSize: 13, margin: 0 }}>{appName}</Text>
          <Heading as="h1" style={{ color: "#0f172a", fontSize: 22, margin: "8px 0 16px" }}>{title}</Heading>
          <Text style={{ color: "#334155", fontSize: 15, lineHeight: "24px" }}>{body}</Text>
          {actionUrl && (
            <Section style={{ margin: "24px 0" }}>
              <Button href={actionUrl} style={{ backgroundColor: "#4338ca", borderRadius: 8, color: "#ffffff", fontSize: 15, padding: "12px 20px" }}>
                {actionLabel}
              </Button>
            </Section>
          )}
          <Hr style={{ borderColor: "#e2e8f0" }} />
          <Text style={{ color: "#94a3b8", fontSize: 12 }}>You receive this because of your notification settings in {appName}.</Text>
        </Container>
      </Body>
    </Html>
  )
}
