using System.Text;
using System.Threading.RateLimiting;
using Agenda.Api.Data;
using Agenda.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Npgsql;

var builder = WebApplication.CreateBuilder(args);

// Railway define a porta em $PORT; local usa o perfil de launch.
var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(port))
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");

// Connection string: local vem de ConnectionStrings:Default (user-secrets);
// no Railway, do DATABASE_URL (formato URI do plugin Postgres).
var conexao = builder.Configuration.GetConnectionString("Default")
    ?? ConnectionStringDeUrl(Environment.GetEnvironmentVariable("DATABASE_URL"))
    ?? throw new InvalidOperationException(
        "Sem connection string. Defina ConnectionStrings__Default ou DATABASE_URL.");

builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(conexao));

var chave = Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!);
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o => o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = false,
        ValidateAudience = false,
        IssuerSigningKey = new SymmetricSecurityKey(chave)
    });
builder.Services.AddAuthorization();

// CORS só importa em dev (front em :4200). Em produção o front é servido
// pela própria API (mesma origem), então não há chamada cross-origin.
builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins("http://localhost:4200").AllowAnyHeader().AllowAnyMethod()));

builder.Services.AddScoped<TokenService>();
builder.Services.AddControllers();

// Atrás do proxy do Railway: respeita X-Forwarded-For para ver o IP real do cliente.
builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    o.KnownIPNetworks.Clear();
    o.KnownProxies.Clear();
});

// Rate limiting por IP nas rotas sensíveis: freia força bruta no login/cadastro.
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("auth", http =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: http.Connection.RemoteIpAddress?.ToString() ?? "desconhecido",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                Window = TimeSpan.FromMinutes(1),
                PermitLimit = 10,
                QueueLimit = 0
            }));
});

var app = builder.Build();

// Aplica migrations pendentes no startup (deploy sem passo manual).
using (var scope = app.Services.CreateScope())
    scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.Migrate();

app.UseForwardedHeaders();

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseCors();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
// Qualquer rota não-API cai no index.html (roteamento do Angular).
app.MapFallbackToFile("index.html");

app.Run();

// Converte postgres://user:senha@host:porta/banco (DATABASE_URL do Railway)
// para o formato key-value do Npgsql.
static string? ConnectionStringDeUrl(string? databaseUrl)
{
    if (string.IsNullOrWhiteSpace(databaseUrl)) return null;

    var uri = new Uri(databaseUrl);
    var cred = uri.UserInfo.Split(':', 2);
    return new NpgsqlConnectionStringBuilder
    {
        Host = uri.Host,
        Port = uri.Port,
        Username = cred[0],
        Password = cred.Length > 1 ? Uri.UnescapeDataString(cred[1]) : "",
        Database = uri.AbsolutePath.TrimStart('/'),
        SslMode = SslMode.Prefer
    }.ToString();
}
