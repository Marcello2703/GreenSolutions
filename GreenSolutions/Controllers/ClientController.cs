using GreenSolutions.Models;
using GreenSolutions.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GreenSolutions.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ClientController : ControllerBase
    {
        private readonly AppDbContext _appDbContext;

        public ClientController(AppDbContext appDbContext)
        {
            _appDbContext = appDbContext;
        }

        [HttpPost]
        public async Task<IActionResult> AddClient(Client client)
        {
            _appDbContext.ClientsDB.Add(client);
            await _appDbContext.SaveChangesAsync();

            return Ok(client);
        }

        [HttpGet("getAllClients")]
        public async Task<ActionResult<IEnumerable<Client>>> GetAllClients()
        {
            var clients = await _appDbContext.ClientsDB.ToListAsync();
            if (!clients.Any()) { return NotFound("Não existem clientes."); }

            return Ok(clients);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<IEnumerable<Client>>> GetClientById(int id)
        {
            var client = await _appDbContext.ClientsDB.FindAsync(id);

            if (client == null)
            {
                return NotFound("Cliente não encontrado.");
            }
            return Ok(client);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateClient(int id, [FromBody] DTOs.ClientDTOs.UpdateClientDTO updatedClient)
        {
            var client = await _appDbContext.ClientsDB.FindAsync(id);
            if (client == null)
            {
                return NotFound("Cliente não encontrado.");
            }

            client.Responsible = updatedClient.Responsible;
            client.Name = updatedClient.Name;
            client.CNPJ = updatedClient.CNPJ;
            client.Address = updatedClient.Address;
            client.Phone = updatedClient.Phone;
            client.State = updatedClient.State;
            client.Email = updatedClient.Email;

            _appDbContext.Entry(client).CurrentValues.SetValues(updatedClient);
            await _appDbContext.SaveChangesAsync();

            return StatusCode(201, updatedClient);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteClient(int id)
        {
            var client = await _appDbContext.ClientsDB.FindAsync(id);
            if (client == null)
            {
                return NotFound("Cliente não encontrado.");
            }

            if (await _appDbContext.OrdersDB.AnyAsync(order => order.ClientId == id))
                return Conflict("O cliente não pode ser excluído enquanto possuir pedidos relacionados.");

            _appDbContext.ClientsDB.Remove(client);
            await _appDbContext.SaveChangesAsync();

            return Ok("Cliente deletado.");
        }
    }
}
